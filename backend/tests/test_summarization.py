import os
import json
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

transcript = """
Good morning everyone. Let's discuss the project release.

Rahul will fix the authentication bug by Friday.
Priya will prepare the deployment documentation by Monday.

The team decided to release the beta version next Tuesday.

We also discussed the database migration, but we have not decided
whether to migrate before or after the beta release.

There was a suggestion to add email notifications, but this was
not finalized.
"""

system_prompt = """
You are a meeting intelligence assistant.

Analyze the meeting transcript and extract factual, actionable information.

Rules:
- Write a concise executive summary.
- Include only decisions that were explicitly made.
- Include action items only when a task was actually assigned.
- Identify the owner only when explicitly mentioned.
- Identify the deadline only when explicitly mentioned.
- Never invent owners, deadlines, decisions, or facts.
- Suggestions must NOT be treated as decisions.
- Unresolved questions or undecided topics belong in unresolved_issues.
"""

response = client.chat.completions.create(
    model="openai/gpt-oss-20b",
    messages=[
        {
            "role": "system",
            "content": system_prompt
        },
        {
            "role": "user",
            "content": transcript
        }
    ],
    response_format={
        "type": "json_schema",
        "json_schema": {
            "name": "meeting_analysis",
            "strict": True,
            "schema": {
                "type": "object",
                "properties": {
                    "summary": {
                        "type": "string"
                    },
                    "key_decisions": {
                        "type": "array",
                        "items": {
                            "type": "string"
                        }
                    },
                    "action_items": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "task": {
                                    "type": "string"
                                },
                                "owner": {
                                    "type": ["string", "null"]
                                },
                                "deadline": {
                                    "type": ["string", "null"]
                                }
                            },
                            "required": [
                                "task",
                                "owner",
                                "deadline"
                            ],
                            "additionalProperties": False
                        }
                    },
                    "discussion_points": {
                        "type": "array",
                        "items": {
                            "type": "string"
                        }
                    },
                    "unresolved_issues": {
                        "type": "array",
                        "items": {
                            "type": "string"
                        }
                    }
                },
                "required": [
                    "summary",
                    "key_decisions",
                    "action_items",
                    "discussion_points",
                    "unresolved_issues"
                ],
                "additionalProperties": False
            }
        }
    },
    temperature=0
)

result = json.loads(response.choices[0].message.content)

print("\n--- MEETING ANALYSIS ---\n")
print(json.dumps(result, indent=2))