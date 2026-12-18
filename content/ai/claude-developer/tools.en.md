---
title: "Tool definitions"
translationKey: ccdv-tools
eyebrow: "CCDV-F · 3/10"
summary: "Define a read-only order lookup and validate its arguments."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Separate selection from permission

Use a distinct name and explain when to use each tool. A lookup requires an exact ID. A search can take a partial name and return a page plus a cursor. Keep account identity in trusted application state. Enforce ownership and check real dates even if their strings pass the schema.

input_schema uses JSON Schema. properties describes fields, required makes them mandatory and additionalProperties can forbid extras. Use enum for a closed list, string for 0042, integer for counts, boolean for flags and array for ordered lists.

For supported configurations set tool_choice.type to auto for optional use, any to require some tool, tool with a name for one specific function, or none to prevent calls. Selection never grants permission. Save this file as orders.py beside the next lab.

## Try it

~~~python
tool = {
    "name": "lookup_order",
    "description": "Read shipment status for one exact order ID. No changes.",
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string"}},
        "required": ["order_id"], "additionalProperties": False
    }
}

def lookup(args, account):
    if set(args) != {"order_id"} or not isinstance(args["order_id"], str):
        raise ValueError("Expected one string order_id")
    records = {("demo", "A1"): "shipped", ("demo", "0042"): "packing"}
    result = records.get((account, args["order_id"]))
    if result is None:
        raise ValueError("Order unavailable")
    return result

if __name__ == "__main__":
    print(lookup({"order_id": "0042"}, "demo"))
~~~

Expect packing. Change the ID to integer 42, then change the account to guest with the original ID. The first fails validation and the second cannot see the record.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-tools/)
- [Documentation · Tool definitions](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Next · Tool execution](/en/ai/claude-developer/execution/)
