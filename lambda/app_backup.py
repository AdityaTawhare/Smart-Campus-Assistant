
import json
import os
import uuid
import boto3
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("SmartCampusComplaints")


def lambda_handler(event, context):
    try:
        method = event.get("httpMethod", "")
        method = method or event.get("requestContext", {}).get("http", {}).get("method", "")
        params = event.get("queryStringParameters") or {}

        body = event.get("body", event)

        if isinstance(body, str):
            body = json.loads(body)

        # GET: Look up one complaint or list a student's complaints
        if method == "GET" or event.get("operation") == "get":
            complaint_id = params.get("complaintId") or event.get("complaintId")
            student_id = params.get("studentId") or event.get("studentId")

            if complaint_id:
                result = table.get_item(
                    Key={"complaintId": complaint_id}
                )
                item = result.get("Item")

                if not item:
                    return response(404, {"error": "Complaint not found."})

                return response(200, {"complaint": item})

            if student_id:
                result = table.query(
                    IndexName="StudentIdIndex",
                    KeyConditionExpression=Key("studentId").eq(student_id),
                    ScanIndexForward=False
                )

                return response(200, {
                    "complaints": result.get("Items", []),
                    "count": len(result.get("Items", []))
                })

            return response(400, {
                "error": "Provide complaintId or studentId."
            })

        # POST: Submit a complaint
        if method == "POST" or event.get("operation") == "submit":
            complaint = body.get("complaint", "").strip()
            student_id = body.get("studentId", "").strip()
            category = body.get("category", "General").strip()

            if not complaint or not student_id:
                return response(400, {
                    "error": "Both complaint and studentId are required."
                })

            item = {
                "complaintId": str(uuid.uuid4()),
                "studentId": student_id,
                "complaint": complaint,
                "category": category,
                "status": "Pending",
                "createdAt": datetime.now(timezone.utc).isoformat()
            }

            table.put_item(Item=item)

            return response(201, {
                "message": "Complaint submitted successfully.",
                "complaint": item
            })

        return response(400, {
            "error": "Unsupported operation or HTTP method."
        })

    except (json.JSONDecodeError, AttributeError, TypeError):
        return response(400, {"error": "Invalid request."})
    except Exception:
        print("Error while processing complaint.")
        return response(500, {"error": "Internal server error."})


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body)
    }
