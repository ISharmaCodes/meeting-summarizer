from app.services.summarization import summarize_transcript


transcript = """
Good morning everyone. Let's discuss the project release.

Rahul will fix the authentication bug by Friday.
Priya will prepare the deployment documentation by Monday.

The team decided to release the beta version next Tuesday.

We discussed the database migration, but no decision was made.

There was also a suggestion to add email notifications,
but this was not finalized.
"""

result = summarize_transcript(transcript)

print("\n--- MEETING ANALYSIS ---\n")

print("SUMMARY:")
print(result["summary"])

print("\nKEY DECISIONS:")
for decision in result["key_decisions"]:
    print(f"- {decision}")

print("\nACTION ITEMS:")
for item in result["action_items"]:
    print(
        f"- {item['task']} | "
        f"Owner: {item['owner']} | "
        f"Deadline: {item['deadline']}"
    )

print("\nDISCUSSION POINTS:")
for point in result["discussion_points"]:
    print(f"- {point}")

print("\nUNRESOLVED ISSUES:")
for issue in result["unresolved_issues"]:
    print(f"- {issue}")