import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, PutCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

export const handler = async (event) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token",
    "Access-Control-Max-Age": "86400"
  };

  // Handle Preflight Security Checks immediately
  let method = (event.httpMethod || event.requestContext?.http?.method || "").toUpperCase();
  if (method === "OPTIONS" || event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify({ message: "Success" }) };
  }

  // Parse incoming body payload once at the top
  let body = {};
  if (event.body) {
    try {
      body = typeof event.body === "string" ? JSON.parse(event.body) : event.body;
    } catch (e) {
      console.warn("Body parsing failed:", e);
    }
  }

  const client = new DynamoDBClient({});
  const docClient = DynamoDBDocumentClient.from(client);
  const tableName = process.env.TABLE_NAME || "applications";

  try {
    // Unpack data fields from both root (Non-Proxy) and nested (Proxy) payloads
    let company = event.company || body.company;
    let role = event.role || body.role;
    let status = event.status || body.status;
    let applicationDate = event.applicationDate || body.applicationDate;
    let userId = event.userId || event.queryStringParameters?.userId || body.userId;
    let targetId = event.applicationId || event.id || event.queryStringParameters?.applicationId || body.applicationId || body.id;

    // PROFILE SETTINGS WORKFLOW: Save profile data keyed by PROFILE#userId
    if (body.isProfileSettings || method === "PUT") {
      if (!userId) {
        return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ message: "Missing userId" }) };
      }
      const profileKey = `PROFILE#${userId}`;
      const profileItem = {
        applicationId: profileKey, // Re-use partition key structure safely
        id: profileKey,
        userId: userId,
        isProfile: true,
        displayName: body.displayName,
        professionalTitle: body.professionalTitle,
        targetRoles: body.targetRoles,
        updatedAt: new Date().toISOString()
      };
      await docClient.send(new PutCommand({ TableName: tableName, Item: profileItem }));
      return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(profileItem) };
    }

    // WORKFLOW A: Explicit DELETE Check
    if (method === "DELETE" || event.httpMethod === "DELETE" || (!company && !role && targetId)) {
      if (!targetId) {
        return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ message: "Missing target identifier ID" }) };
      }

      await docClient.send(new DeleteCommand({
        TableName: tableName,
        Key: { applicationId: String(targetId) }
      }));

      return { statusCode: 200, headers: corsHeaders, body: JSON.stringify({ message: "Deleted successfully", deletedId: targetId }) };
    }

    // WORKFLOW B: If form properties exist, execute a database write (POST)
    if (company || role) {
      const trackingId = randomUUID();
      const item = {
        applicationId: trackingId,
        id: trackingId,
        userId: userId || "unknown-user",
        company: String(company || "Unnamed Company"),
        role: String(role || "Developer"),
        status: String(status || "Applied"),
        applicationDate: applicationDate || new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      };

      await docClient.send(new PutCommand({ TableName: tableName, Item: item }));
      return { statusCode: 201, headers: corsHeaders, body: JSON.stringify(item) };
    }

    // WORKFLOW C: Default fallback — fetch and filter records (GET)
    const result = await docClient.send(new ScanCommand({ TableName: tableName }));
    const items = result.Items || [];
    const filteredItems = userId ? items.filter(i => i.userId === userId) : items;

    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(filteredItems) };

  } catch (err) {
    return { statusCode: 500, headers: corsHeaders, body: JSON.stringify({ error: err.message }) };
  }
};