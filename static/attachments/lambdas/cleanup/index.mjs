// Cleanup: EventBridge gọi định kỳ, chuyển báo cáo quá hạn sang EXPIRED
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (_event, context) => {
  const now = Math.floor(Date.now() / 1000);
  const hasTime = () => !context?.getRemainingTimeInMillis || context.getRemainingTimeInMillis() > 5000;
  let expired = 0;

  for (const status of ['APPROVED', 'PENDING']) {
    let startKey;
    do {
      const res = await db.send(new QueryCommand({
        TableName: process.env.INCIDENTS_TABLE,
        IndexName: 'status-expiresAt-index',
        KeyConditionExpression: '#s = :s AND expiresAt <= :now',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: { ':s': status, ':now': now },
        ExclusiveStartKey: startKey,
        Limit: 100,
      }));
      for (const { incidentId } of res.Items ?? []) {
        try {
          await db.send(new UpdateCommand({
            TableName: process.env.INCIDENTS_TABLE,
            Key: { incidentId },
            UpdateExpression: 'SET #s = :expired',
            ConditionExpression: '#s = :old AND expiresAt <= :now',
            ExpressionAttributeNames: { '#s': 'status' },
            ExpressionAttributeValues: { ':expired': 'EXPIRED', ':old': status, ':now': now },
          }));
          expired++;
        } catch (err) {
          if (err.name !== 'ConditionalCheckFailedException') throw err;
        }
      }
      startKey = res.LastEvaluatedKey;
    } while (startKey && hasTime());
  }

  console.log(`Đã hết hạn ${expired} báo cáo`);
  return { expired };
};
