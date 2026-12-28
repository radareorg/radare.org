# 20 - Count the Number of Instructions in a Function (WIP)

Welcome to Day 20 of the Radare2 Advent of Code! Today, we’re exploring how to count the number of instructions in a function, a valuable metric for understanding the complexity and size of a function. Radare2 provides several methods for retrieving this information, including the `afi` command, numeric variables, and additional commands like `pir` for verification.

## Counting Instructions with `afi`

The `afi` command (analyze function info) provides detailed data about the current function, including the number of instructions, the function’s size, and various other properties. To view the number of instructions in the current function, simply seek to the function and run:

```bash
afi~instr
This command filters the output to display only the instruction count. For example:

plaintext
Copy code
[0x100003a58]> afi~instr
num-instrs: 518
[0x100003a58]>
In this output, num-instrs: 518 tells us that the function at address 0x100003a58 contains 518 instructions.

Using Function-Related Numeric Variables for Instruction Count

Radare2 also makes function information available through numeric variables (numvars) that are usable in math operations and script automation. You can explore all available function-related numeric variables with:

bash
Copy code
?$?~F
This command lists function-specific numvars, including those for counting instructions. Here’s a snippet of the output:

plaintext
Copy code
| $FI           function instructions
| $Fs           linear function size
| $FS           bbsum function size
| $FB           begin of function
| $FE           end of function
| $Fc:nth       nth call
| $Fj:nth       nth jump
$FI: Represents the instruction count of the current function.
$FB and $FE: Beginning and end of the function.
$Fs and $FS: Different ways to measure function size, either linearly or as a sum of basic blocks.
To display the number of instructions using $FI, you can run:

bash
Copy code
?vi $FI
This command retrieves and displays the instruction count, providing the same information as afi~instr.

Verifying the Instruction Count with pir

To further verify the instruction count, you can use the pir command, which prints all instructions within the function, including those in all basic blocks. By counting the lines in the output, you can confirm the instruction count manually.

To run this verification, use:

bash
Copy code
pir~?
The pir~? command counts the lines output by pir, giving you the exact number of instructions in the function. For our example, the result should be:

plaintext
Copy code
518
This matches the count obtained from both afi and $FI, confirming the accuracy of the instruction count.

Summary

Counting instructions in a function with Radare2 can be done in multiple ways. The afi~instr command is straightforward, while $FI provides direct access to the count for scripting or math operations. Finally, the pir~? command offers a reliable way to verify the count by manually listing each instruction. Together, these tools offer a thorough approach to analyzing function complexity in Radare2.

Stay tuned for tomorrow’s Radare2 challenge as we explore more advanced analysis techniques!
