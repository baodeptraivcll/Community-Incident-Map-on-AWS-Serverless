// Map API: GET /api/incidents?bbox=west,south,east,north
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const s3 = new S3Client({});
const MAX_ITEMS = 300;

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

// Chỉ nhận request đi qua CloudFront (nếu có đặt ORIGIN_SECRET)
const fromCloudFront = (event) => {
  const secret = process.env.ORIGIN_SECRET;
  if (!secret) return true;
  return Object.entries(event.headers ?? {})
    .some(([k, v]) => k.toLowerCase() === 'x-origin-verify' && v === secret);
};

const parseBbox = (text) => {
  if (!text) return null;
  const n = text.split(',').map(Number);
  return n.length === 4 && n.every(Number.isFinite) ? n : null;
};

export const handler = async (event) => {
  if (!fromCloudFront(event)) return json(403, { error: 'Forbidden' });

  try {
    const bbox = parseBbox(event.queryStringParameters?.bbox);
    const now = Math.floor(Date.now() / 1000);
    const found = [];
    let startKey;
    let pages = 0;

    do {
      const res = await db.send(new QueryCommand({
        TableName: process.env.INCIDENTS_TABLE,
        IndexName: 'status-expiresAt-index',
        KeyConditionExpression: '#s = :s AND expiresAt > :now',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: { ':s': 'APPROVED', ':now': now },
        ScanIndexForward: false,
        ExclusiveStartKey: startKey,
      }));
      for (const item of res.Items ?? []) {
        if (bbox) {
          const [west, south, east, north] = bbox;
          if (item.lng < west || item.lng > east || item.lat < south || item.lat > north) continue;
        }
        found.push(item);
        if (found.length >= MAX_ITEMS) break;
      }
      startKey = res.LastEvaluatedKey;
    } while (startKey && found.length < MAX_ITEMS && ++pages < 10);

    const incidents = await Promise.all(found.map(async (i) => ({
      incidentId: i.incidentId,
      type: i.type,
      description: i.description,
      address: i.address,
      lat: i.lat,
      lng: i.lng,
      createdAt: i.createdAt,
      expiresAt: i.expiresAt,
      confirmVotes: i.confirmVotes ?? 0,
      goneVotes: i.goneVotes ?? 0,
      imageUrl: await getSignedUrl(
        s3,
        new GetObjectCommand({ Bucket: process.env.UPLOAD_BUCKET, Key: i.imageKey }),
        { expiresIn: 900 },
      ),
    })));

    return json(200, { incidents });
  } catch (err) {
    console.error(err);
    return json(500, { error: 'Lỗi máy chủ' });
  }
};
