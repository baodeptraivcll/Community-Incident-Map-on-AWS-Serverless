// Vote API: POST /api/votes  { incidentId, vote: "confirm" | "gone" }
import { createHash } from 'node:crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, TransactWriteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

const header = (event, name) =>
  Object.entries(event.headers ?? {}).find(([k]) => k.toLowerCase() === name)?.[1];

const fromCloudFront = (event) => {
  const secret = process.env.ORIGIN_SECRET;
  return !secret || header(event, 'x-origin-verify') === secret;
};

// Đi qua CloudFront -> API Gateway thì X-Forwarded-For là "..., IP người dùng, IP CloudFront".
// Lấy phần tử áp chót; các giá trị phía trước do client tự gửi nên không tin được.
const viewerIp = (event) => {
  const chain = (header(event, 'x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (process.env.ORIGIN_SECRET && chain.length >= 2) return chain[chain.length - 2];
  return event.requestContext?.identity?.sourceIp ?? 'unknown';
};

export const handler = async (event) => {
  if (!fromCloudFront(event)) return json(403, { error: 'Forbidden' });

  let body;
  try {
    body = JSON.parse(event.body ?? '');
  } catch {
    return json(400, { error: 'JSON không hợp lệ' });
  }
  const { incidentId, vote } = body ?? {};
  if (typeof incidentId !== 'string' || !/^[0-9a-f-]{36}$/.test(incidentId)) {
    return json(400, { error: 'incidentId không hợp lệ' });
  }
  if (vote !== 'confirm' && vote !== 'gone') return json(400, { error: 'vote không hợp lệ' });

  // Mỗi IP bình chọn 1 lần cho mỗi sự cố. Chỉ lưu mã băm, không lưu IP.
  const voterId = createHash('sha256')
    .update(`${process.env.VOTE_SALT}:${viewerIp(event)}`)
    .digest('hex');
  const now = Math.floor(Date.now() / 1000);
  const field = vote === 'confirm' ? 'confirmVotes' : 'goneVotes';

  try {
    await db.send(new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: process.env.VOTES_TABLE,
            Item: { incidentId, voterId, vote, createdAt: now, ttl: now + 8 * 86400 },
            ConditionExpression: 'attribute_not_exists(incidentId)',
          },
        },
        {
          Update: {
            TableName: process.env.INCIDENTS_TABLE,
            Key: { incidentId },
            UpdateExpression: 'ADD #f :one',
            ConditionExpression: '#s = :approved AND expiresAt > :now',
            ExpressionAttributeNames: { '#f': field, '#s': 'status' },
            ExpressionAttributeValues: { ':one': 1, ':approved': 'APPROVED', ':now': now },
          },
        },
      ],
    }));
  } catch (err) {
    if (err.name === 'TransactionCanceledException') {
      const [voteCheck, incidentCheck] = err.CancellationReasons ?? [];
      if (voteCheck?.Code === 'ConditionalCheckFailed') return json(409, { error: 'Bạn đã bình chọn rồi' });
      if (incidentCheck?.Code === 'ConditionalCheckFailed') {
        return json(404, { error: 'Sự cố không còn hiển thị' });
      }
      return json(503, { error: 'Hệ thống bận, hãy thử lại' });
    }
    console.error(err);
    return json(500, { error: 'Lỗi máy chủ' });
  }

  // Đủ nhiều người báo "không còn nữa" thì cho hết hạn sớm
  try {
    await db.send(new UpdateCommand({
      TableName: process.env.INCIDENTS_TABLE,
      Key: { incidentId },
      UpdateExpression: 'SET #s = :expired',
      ConditionExpression: '#s = :approved AND goneVotes >= :min AND goneVotes > confirmVotes',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: {
        ':expired': 'EXPIRED',
        ':approved': 'APPROVED',
        ':min': Number(process.env.GONE_THRESHOLD || 5),
      },
    }));
  } catch (err) {
    if (err.name !== 'ConditionalCheckFailedException') console.error(err);
  }

  return json(200, { ok: true });
};
