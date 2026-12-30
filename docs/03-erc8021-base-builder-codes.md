# ERC-8021 Base Builder Codes (Schema 0x00) Calldata Attribution

## Binary Wire Layout (Backwards-Parsed Suffix)
ERC-8021 appends attribution metadata to the end of EVM transaction calldata so contracts ignore extra trailing bytes while indexers parse from the right:

```text
[original calldata] + [ASCII codes CSV] + [codesLength: 1 byte] + [schemaId=0x00: 1 byte] + [marker: 16 bytes]
```

The canonical 16-byte marker is:
```text
0x80218021802180218021802180218021
```

## Canonical Test Vector
- Input Builder Code: `quant_ai_mcp` (12 ASCII bytes: `7175616e745f61695f6d6370`)
- Length byte: `0x0c` (`12`)
- Schema byte: `0x00`
- Full Suffix Hex:
  ```text
  0x7175616e745f61695f6d63700c0080218021802180218021802180218021
  ```

## Security Constraint
Validate ASCII encoding and enforce `len(codes_bytes) <= 255` before encoding; return `None` when backwards-parsing truncated or unknown-marker calldata.
