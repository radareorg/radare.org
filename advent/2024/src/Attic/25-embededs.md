# Day 25: Embedded Resources (WIP)

Goal: Discover and analyze embedded resources within a binary, which could include images, configuration files, or encrypted data often stored in resource sections.

List Resource Sections with iR: Run iR to identify and list resource sections in the binary, typically found in formats like PE or Mach-O.
Extract Resources with px or pf: Use px to dump raw data or pf (print format) to parse structured data in known formats (e.g., icons, strings, JSON).
Identify and Decode Encoded Resources: If resources appear encoded (e.g., Base64 or custom encoding), decode them using Radare2’s tools (p6ds, rax2).
Practical Application: This is especially useful for reverse engineering malware and applications that store configuration or encrypted data within the binary itself.

# 25 - Extract and Analyze Embedded Resources

Welcome to Day 25 of the Radare2 Advent of Code! Today’s focus is on identifying and extracting **embedded resources** within a binary. Many applications store resources like images, configuration files, strings, or encrypted data within the binary itself. By analyzing these embedded resources, we can gain insights into how the application operates, identify sensitive data, and even uncover configuration or encryption settings.

Radare2 provides several tools for locating and extracting these resources from the binary, enabling a deeper analysis of what the binary contains beyond its code.

## Identifying Resource Sections with `iR`

Many binaries store resources in specific **sections**. Radare2 can list these sections with the `iR` command, which shows sections designated for resource storage.

To list all resource sections in a binary, run:

```bash
iR
```

This command lists sections like .rsrc (used in PE files for embedded resources) or other custom sections that the binary uses for resource storage.

Example Output
plaintext
Copy code
[0x10000000]> iR
[Resource Sections]
vaddr=0x100a0000 paddr=0x001a0000 sz=0x2000 name=.rsrc
vaddr=0x100b0000 paddr=0x001b0000 sz=0x1000 name=.data
...
In this output:

vaddr: Virtual address of the section in memory.
paddr: Physical address of the section within the binary.
sz: Size of the section.
name: Name of the section (e.g., .rsrc or .data).
Extracting Resource Data with px and pf

Once you’ve identified the resource section, you can dump its raw data or parse structured data with Radare2’s print commands.

## Dumping Raw Data with px

To extract raw bytes from a resource section, use the px command followed by the size of the data you want to extract. For example:

```bash
[0x100a0000]> px 256
```

This command dumps 256 bytes from the resource section at the current offset (0x100a0000), allowing you to inspect the raw data.

Parsing Structured Data with pf
If the resource data has a known format (like an icon header, image file, or JSON structure), you can use pf (print format) to parse it.

For example, to parse a structured format in the resource section:

```
[0x100a0000]> pf my_format
```

This command prints the data in a format that matches the specified structure, making it easier to interpret embedded data like configuration files or serialized objects.

## Decoding Encoded Resources

Sometimes, resource data within a binary is encoded for security or obfuscation purposes, such as Base64 encoding or a custom encoding scheme. Radare2 provides tools to decode this data directly within the binary.

## Dumping Artifacts

TODO: explain wtf command

For command-line operations, you can also use rax2, Radare2’s standalone tool, to decode or convert Base64 data:

## Practical Use Cases for Extracting Embedded Resources

Extracting Configuration Files: Applications may store configuration data, like API keys, server addresses, or settings, in resource sections. By extracting and analyzing this data, you can identify potential vulnerabilities or sensitive information.

Analyzing Embedded Images or Icons: Some binaries include embedded images, icons, or UI elements. Extracting these resources can help understand branding, look-and-feel elements, or even UI logic if the images are part of the interface.

Inspecting Encrypted or Obfuscated Data: Malware often stores encrypted or obfuscated data within the binary to evade detection. Radare2’s decoding tools can help you reveal hidden data by decoding common encoding schemes or analyzing data patterns.

Detecting Embedded Scripts or Commands: Binaries may contain embedded scripts, commands, or serialized objects within their resource sections. By extracting and decoding these resources, you can gain insight into the application’s behavior, configuration, and dependencies.
Summary

Radare2 provides powerful tools for detecting, extracting, and decoding embedded resources within a binary. By using iR to locate resource sections, px and pf to dump or parse data, and decoding tools like p6ds, you can analyze hidden data, configuration files, and encoded information. Extracting these resources is essential for thorough reverse engineering, malware analysis, and binary analysis.

Thank you for following along on Day 25! Stay tuned as we continue to unlock Radare2’s full potential in advanced binary analysis.
