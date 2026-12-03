// Moderation: S3 ObjectCreated -> Rekognition -> cập nhật DynamoDB -> SNS
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, HeadObjectCommand } from '@aws-sdk/client-s3';
import { RekognitionClient, DetectModerationLabelsCommand, DetectLabelsCommand } from '@aws-sdk/client-rekognition';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const s3 = new S3Client({});
const rekognition = new RekognitionClient({});
const sns = new SNSClient({});

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
// Lưu ý: ảnh tai nạn thật có thể bị gắn "Violence" hoặc "Visually Disturbing".
const DEFAULT_BLOCKED = [
  'Explicit',
  'Non-Explicit Nudity of Intimate parts and Kissing',
  'Violence',
  'Visually Disturbing',
  'Hate Symbols',
  'Rude Gestures',
].join(',');

// Ảnh phải có ít nhất 1 nhãn này mới được coi là liên quan đến sự cố.
// Cố ý không dùng nhãn chung chung như City, Outdoors (ảnh chỉ có chữ cũng bị gắn).
const DEFAULT_RELEVANT = [
  'Road', 'Street', 'Highway', 'Freeway', 'Intersection', 'Tarmac', 'Road Sign', 'Sidewalk', 'Path', 'Alley',
  'Traffic Jam', 'Traffic Light', 'Transportation', 'Vehicle', 'Car', 'Truck', 'Bus', 'Motorcycle', 'Scooter', 'Bicycle',
  'Flood', 'Fire', 'Smoke',
].join(',');

const toSet = (text) => new Set(text.split(',').map((s) => s.trim()));

const checkRelevance = async (image) => {
  if (process.env.RELEVANT_LABELS === 'off') return [];
  const relevant = toSet(process.env.RELEVANT_LABELS || DEFAULT_RELEVANT);
  const res = await rekognition.send(new DetectLabelsCommand({
    Image: image,
    MaxLabels: 50,
    MinConfidence: Number(process.env.MIN_RELEVANT_CONFIDENCE || 70),
  }));
  const labels = res.Labels ?? [];
  if (labels.some((l) => relevant.has(l.Name))) return [];
  const seen = labels.slice(0, 8).map((l) => l.Name).join(', ') || 'không nhận ra gì';
  return [`Ảnh không giống cảnh sự cố (thấy: ${seen})`];
};

const check = async (bucket, key) => {
  const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  if (head.ContentLength > MAX_IMAGE_BYTES) return ['Ảnh quá lớn'];

  const blocked = toSet(process.env.BLOCKED_LABELS || DEFAULT_BLOCKED);
  const image = { S3Object: { Bucket: bucket, Name: key } };
  try {
    // Bước 1: nội dung phản cảm
    const res = await rekognition.send(new DetectModerationLabelsCommand({
      Image: image,
      MinConfidence: Number(process.env.MIN_CONFIDENCE || 60),
    }));
    const bad = (res.ModerationLabels ?? [])
      .filter((l) => blocked.has(l.Name) || blocked.has(l.ParentName))
      .map((l) => `${l.Name} (${Math.round(l.Confidence)}%)`);
    if (bad.length) return bad;
    // Bước 2: ảnh có liên quan đến sự cố không
    return await checkRelevance(image);
  } catch (err) {
    if (err.name === 'InvalidImageFormatException' || err.name === 'ImageTooLargeException') {
      return [`Ảnh không hợp lệ: ${err.name}`];
    }
    throw err; // lỗi tạm thời: để Lambda tự thử lại
  }
};

export const handler = async (event) => {
  for (const record of event.Records ?? []) {
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));
    const incidentId = key.match(/^uploads\/([0-9a-f-]{36})\.jpg$/)?.[1];
    if (!incidentId) continue;

    const reasons = await check(bucket, key);
    const status = reasons.length ? 'REJECTED' : 'APPROVED';

    try {
      await db.send(new UpdateCommand({
        TableName: process.env.INCIDENTS_TABLE,
        Key: { incidentId },
        UpdateExpression: 'SET #s = :new, moderationReasons = :r',
        ConditionExpression: '#s = :pending',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: { ':new': status, ':r': reasons, ':pending': 'PENDING' },
      }));
    } catch (err) {
      if (err.name === 'ConditionalCheckFailedException') continue; // đã xử lý hoặc đã hết hạn
      throw err;
    }
    console.log(JSON.stringify({ incidentId, status, reasons }));

    const notify = status === 'REJECTED' || process.env.NOTIFY_APPROVED === 'true';
    if (notify && process.env.SNS_TOPIC_ARN) {
      try {
        await sns.send(new PublishCommand({
          TopicArn: process.env.SNS_TOPIC_ARN,
          Subject: `[Map] Bao cao ${status}`, // SNS email chỉ nhận tiêu đề ASCII
          Message: `Mã sự cố: ${incidentId}\nTrạng thái: ${status}\nLý do: ${reasons.join(', ') || '-'}\nẢnh: s3://${bucket}/${key}`,
        }));
      } catch (err) {
        console.error('Gửi SNS lỗi:', err);
      }
    }
  }
};
