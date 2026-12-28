# 21 - Walking the Control Flow Graph (WIP)

Welcome to Day 21 of the Radare2 Advent of Code! Today, we’re diving into **control flow graph (CFG) traversal**, an essential technique for analyzing function flow, understanding branching, and exploring the paths that a program can take at runtime. Radare2 provides powerful tools for CFG traversal, from disassembling individual basic blocks to moving between branches, using visual graph mode, and even building custom graph walkers with `r2pipe`.

## Disassembling the Current Basic Block with `pdb`

To start traversing the control flow, we first need to analyze the **current basic block**. In Radare2, each basic block represents a sequence of instructions executed in succession until a branch or jump is encountered.

To disassemble and view the instructions in the current basic block, use the `pdb` command.

This command disassembles and displays all instructions within the basic block at the current offset, allowing you to inspect its instructions, branching, and any immediate data references.

## Navigating True and False Branches

Basic blocks often end in conditional branches, leading to true and false paths depending on runtime conditions. Radare2 provides shortcuts for navigating to these branches:

* `s $BJ`: Seeks to the true branch of the current basic block.
* `s $BF`: Seeks to the false branch of the current basic block.

For example, after disassembling with pdb, you can move to the true branch with `s $BJ` and to the false branch: `s $BF`, you can undo the last seek with the `s-` command.

This lets you navigate the function’s paths quickly, exploring the different execution flows and inspecting each branch.

## Navigating Switch Tables

If a basic block includes a switch statement, it may have multiple potential branches, often represented as a jump table. Radare2 allows you to seek to a specific case in the switch table using:

```
s $BC:number
```

Where number is the index of the switch case you want to inspect. This command simplifies traversing complex control flows with multiple potential outcomes.

Exploring the Control Flow Graph in Visual Mode with agfv

Radare2’s visual mode provides an interactive way to explore the control flow graph. You can enter visual mode for the control flow graph of the current function using: `agfv`.

Within visual mode, you can navigate the control flow graph more intuitively:

* t: Jump to the true branch of the current basic block.
* f: Jump to the false branch of the current basic block.
* u: Undo the last seek, moving back to the previous location.

Visual mode offers a graphical representation of the control flow, making it easier to understand complex branching and follow the function’s paths.

## Advanced CFG Traversal with afbj and r2pipe

For custom control flow traversal, Radare2 enables advanced users to programmatically access the CFG through JSON data. By exporting a function’s graph in JSON format, you can create custom scripts to analyze or automate graph traversal.

Example: Exporting the Function Graph with afbj
The afbj command outputs the function’s basic blocks in JSON format, including addresses, instructions, and connections to other blocks. To export this data, use `afbj`

The JSON output can be parsed in Radare2 or with external tools (e.g., Python) using r2pipe, allowing you to create your own graph walker or analyzer.

## Using r2pipe for Scripting

With r2pipe, a Python library for interacting with Radare2, you can build scripts to automate CFG traversal, analyze paths, or collect metrics. By parsing the JSON output from afbj, r2pipe enables customized CFG analysis for tasks like vulnerability analysis, performance profiling, or automated testing.

## Summary

Walking the control flow graph in Radare2 helps you understand a program’s branching and possible execution paths. Commands like pdb, s $BJ, and s $BF allow you to navigate basic blocks and branches, while visual mode (agfv) offers an intuitive way to explore the graph interactively. For advanced users, afbj and r2pipe provide a foundation for building custom CFG walkers and analyzing the control flow in detail.

Stay tuned for tomorrow’s Radare2 challenge as we continue exploring advanced reverse engineering techniques!
