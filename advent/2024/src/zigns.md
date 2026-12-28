# Day 24: Zignatures (WIP)

Goal: Learn to detect common code patterns within a binary using Radare2’s zignatures feature. Zignatures create function signatures based on byte patterns, allowing for quick identification of similar functions across different binaries or code sections.

Generate a Zignature with zg: Start by navigating to a function and using zg to create a zignature. This signature will mask out variable bytes for more reliable pattern matching.

Use z-* to List Available Zignatures: Display all generated zignatures to see the function byte patterns that Radare2 has stored.

Pattern Matching with z?: Use z? to search for instances of a specific zignature throughout the binary. This helps in spotting functions with similar behavior or code reuse.

Practical Application: This technique is useful for malware analysis, code reuse detection, and quickly identifying known functions within a new binary.

# 24 - Detect and Analyze Code Patterns with Zignatures

Welcome to Day 24 of the Radare2 Advent of Code! Today, we’ll explore **Zignatures**, Radare2’s feature for generating and detecting code patterns based on byte sequences. Zignatures are function signatures created by analyzing the bytes in a function and masking out certain bits that can vary between builds or compilers. This feature is invaluable for identifying reused code, common library functions, and even known malware patterns across different binaries.

## What Are Zignatures?

A **zignature** is a pattern representing a function or code snippet, based on the byte sequence of the function’s instructions. By masking variable bytes (e.g., addresses or offsets that may change between builds), zignatures allow you to search for similar functions across different binaries or sections, regardless of minor differences.

### Why Use Zignatures?

* **Identify Reused Code**: Spot common functions reused across multiple binaries or code sections.
* **Detect Known Functions**: Quickly locate known library or system functions within a binary.
* **Malware Analysis**: Detect signature-based patterns, enabling fast identification of similar code in new or modified malware samples.

## Generating Zignatures

To create a zignature, seek to the start of the function you want to analyze and run `zg`:

```console
[0x100003a58]> zg
```

This command analyzes the function, generates a byte signature for it, and stores it in Radare2’s signature database. The generated zignature ignores certain variable bytes (like addresses), making it more reliable for pattern matching.

List Available Zignatures with z-*

Once you’ve created zignatures, you can view them with z-*:

```
[0x100003a58]> z-*
```

This lists all stored zignatures, showing each one’s ID, name, and byte pattern. Each zignature is stored with a unique identifier and can be referenced later for searching or reusing.

## Matching Zignatures

To search for occurrences of a specific zignature in the binary, use the z? command. This command attempts to match the byte pattern of the selected zignature throughout the binary, highlighting areas with similar byte sequences.

For example:

```
[0x100003a58]> z? 0
```

This searches for zignature ID 0 across the binary and lists any matched addresses where the function or code pattern appears.

Example Usage of Zignatures
Let’s go through an example to demonstrate the power of zignatures:

Navigate to a Function: Seek to the start of a function you want to analyze:

```
[0x100003a58]> s sym.some_function
```

Generate the Zignature:

```
[0x100003a58]> zg
```

Generated zignature for sym.some_function: 1

Delete all zignatures
```
[0x100003a58]> z-*
```

```
[0x100003a58]> z? 0
Found match for zignature 0 at 0x100005678
```

This example shows that Radare2 matched the pattern of sym.some_function at another address (0x100005678), indicating that a similar function exists elsewhere in the binary.

Viewing the Zignature Mask and Byte Pattern
After creating a zignature, you can inspect its specific bytes and masking. This mask ignores bits that may vary between builds or compilers, improving detection accuracy across different binaries.

To view the bytes used for the signature:

```
z~bytes[1]
```

To view the mask applied to these bytes:

```
z~mask[1]
```

## Practical Use Cases for Zignatures

* **Code Reuse Detection**: Zignatures are excellent for detecting reused code in large codebases or binaries. For example, if you generate a zignature for a commonly reused function, you can identify all its instances in the binary by matching the pattern.

* **Library and System Function Detection**: If a binary statically links common libraries (e.g., libc functions), zignatures can help locate these functions. This is useful for cases where the binary doesn’t include function symbols.

* **Signature Based Malware Classification**: Malware analysts often use zignatures to detect known malicious functions or code sequences across different samples. This enables quick identification of similar malware samples or reused malicious functions.

* **Patch and Binary Diffing:** Zignatures allow you to compare functions across different binary versions, which is helpful for detecting modifications in updated or patched binaries.
Summary

## Challenge

TODO:

## Summary

Radare2’s zignatures provide a powerful way to detect and analyze code patterns based on function byte sequences. By generating, listing, and matching zignatures, you can identify reused code, known functions, and potential malware patterns across binaries. With these tools, Radare2 becomes an invaluable resource for identifying code similarities, streamlining reverse engineering, and enhancing malware analysis.

Stay tuned for tomorrow’s Radare2 challenge as we explore more advanced techniques!
