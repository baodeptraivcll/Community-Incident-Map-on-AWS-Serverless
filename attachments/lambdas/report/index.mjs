// Report API + Reverse Geocoding: POST /api/reports
// Tạo báo cáo PENDING và trả về presigned URL để trình duyệt tải ảnh lên S3.
import { randomUUID } from 'node:crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { GeoPlacesClient, ReverseGeocodeCommand } from '@aws-sdk/client-geo-places';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
// WHEN_REQUIRED: không để SDK chèn checksum vào presigned URL (trình duyệt sẽ bị lỗi)
const s3 = new S3Client({ requestChecksumCalculation: 'WHEN_REQUIRED' });
const geo = new GeoPlacesClient({});

const TYPES = ['flood', 'traffic', 'accident', 'pothole', 'other'];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

const fromCloudFront = (event) => {
  const secret = process.env.ORIGIN_SECRET;
  if (!secret) return true;
  return Object.entries(event.headers ?? {})
    .some(([k, v]) => k.toLowerCase() === 'x-origin-verify' && v === secret);
};

const validate = (b) => {
  if (!b || typeof b !== 'object') return 'Dữ liệu không hợp lệ';
  if (!TYPES.includes(b.type)) return 'Loại sự cố không hợp lệ';
  if (typeof b.lat !== 'number' || !(b.lat >= -90 && b.lat <= 90)) return 'Vĩ độ không hợp lệ';
  if (typeof b.lng !== 'number' || !(b.lng >= -180 && b.lng <= 180)) return 'Kinh độ không hợp lệ';
  if (b.description !== undefined && (typeof b.description !== 'string' || b.description.length > 500)) {
    return 'Mô tả tối đa 500 ký tự';
  }
  if (!Number.isInteger(b.imageSize) || b.imageSize <= 0 || b.imageSize > MAX_IMAGE_BYTES) {
    return 'Ảnh phải nhỏ hơn 3 MB';
  }
  return null;
};

const reverseGeocode = async (lat, lng) => {
  try {
    const res = await geo.send(new ReverseGeocodeCommand({
      QueryPosition: [lng, lat],
      MaxResults: 1,
      Language: 'vi',
      IntendedUse: 'Storage', // bắt buộc vì ta lưu địa chỉ vào DynamoDB
    }));
    const item = res.ResultItems?.[0];
    return item?.Address?.Label ?? item?.Title ?? '';
  } catch (err) {
    console.warn('ReverseGeocode lỗi:', err.name, err.message);
    return ''; // vẫn nhận báo cáo dù không lấy được địa chỉ
  }
};

export const handler = async (event) => {
  if (!fromCloudFront(event)) return json(403, { error: 'Forbidden' });

  let body;
  try {
    body = JSON.parse(event.body ?? '');
  } catch {
    return json(400, { error: 'JSON không hợp lệ' });
  }
  const problem = validate(body);
  if (problem) return json(400, { error: problem });

  try {
    const incidentId = randomUUID();
    const imageKey = `uploads/${incidentId}.jpg`;
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + Number(process.env.EXPIRE_HOURS || 24) * 3600;

    await db.send(new PutCommand({
      TableName: process.env.INCIDENTS_TABLE,
      Item: {
        incidentId,
        status: 'PENDING',
        type: body.type,
        description: (body.description ?? '').trim(),
        lat: body.lat,
        lng: body.lng,
        address: await reverseGeocode(body.lat, body.lng),
        imageKey,
        createdAt: now,
        expiresAt,
        ttl: expiresAt + 7 * 86400, // tuỳ chọn: bật TTL để DynamoDB tự xoá sau 7 ngày
        confirmVotes: 0,
        goneVotes: 0,
      },
      ConditionExpression: 'attribute_not_exists(incidentId)',
    }));

    // Ký kèm dung lượng, loại file và If-None-Match:
    // URL chỉ tải được đúng 1 lần, không thể ghi đè ảnh sau khi đã duyệt.
    const uploadUrl = await getSignedUrl(
      s3,
      new PutObjectCommand({
        Bucket: process.env.UPLOAD_BUCKET,
        Key: imageKey,
        ContentType: 'image/jpeg',
        ContentLength: body.imageSize,
        IfNoneMatch: '*',
      }),
      { expiresIn: 300, signableHeaders: new Set(['content-type']) },
    );

    return json(201, {
      incidentId,
      uploadUrl,
      uploadHeaders: { 'Content-Type': 'image/jpeg', 'If-None-Match': '*' },
    });
  } catch (err) {
    console.error(err);
    return json(500, { error: 'Lỗi máy chủ' });
  }
};
