# 14 - Display the Call Graph for a Function (WIP)

Welcome to Day 14 of the Radare2 Advent of Code! Today’s focus is on visualizing function call graphs, which provide a high-level overview of function interactions within a binary. Call graphs help you understand the flow of function calls, making it easier to analyze control flow, dependencies, and function relationships. Radare2 offers several tools for generating call graphs, viewing them interactively, and exporting them for further analysis.

We’ll cover the `agc` command for generating function-specific call graphs, using `agcv` for visual mode, and exporting the call graph with `agcd` to create an image using Graphviz.

## Displaying a Call Graph for a Specific Function with `agc`

To display the call graph of a single function, use the `agc` command. This command generates a function-specific call graph, showing the functions called by (and sometimes calling) the selected function.

### Basic Usage of `agc`

Seek to the function you want to analyze and then run:

```bash
agc
This command generates a call graph of the current function, displaying the relationships between functions. For example, if you’re examining sym.main, agc will reveal the functions it calls and any direct dependencies.

Visual Mode Call Graph with agcv

Radare2’s visual mode offers an interactive way to explore call graphs. To enter visual mode for a function’s call graph, use:

bash
Copy code
agcv
This opens an interactive, visual representation of the call graph. Once inside, you can:

Navigate: Use the arrow keys to move around the graph.
Zoom and Pan: Adjust your view for better analysis of larger graphs.
The visual mode helps you explore function relationships dynamically, which can be especially useful for more complex functions.

Exporting the Call Graph with agcd for Graphviz

In addition to viewing call graphs in Radare2, you can export them for analysis and sharing. Radare2 lets you save call graphs in Graphviz’s .dot format, which can then be used to generate images.

To export the call graph for a function in Graphviz format, use:

bash
Copy code
agcd > callgraph.dot
This command creates a callgraph.dot file containing the graph structure. You can then use Graphviz’s dot tool to convert this .dot file into a .png image:

bash
Copy code
dot -Tpng callgraph.dot > callgraph.png
This command generates callgraph.png, a visual image of the function call graph that you can view or share as needed.

Generating a Full Program Call Graph with agCv

While agc provides a call graph for the current function, Radare2 also allows you to generate a full program call graph. To do this, use the agCv command (note the uppercase C):

bash
Copy code
agCv
This command generates a call graph of the entire program, showing how functions interact across the binary. It’s particularly useful for large-scale analysis, as it reveals all function interactions, dependencies, and potential entry points.

Summary

Call graphs in Radare2 make it easy to visualize function relationships and control flow. Commands like agc and agcv provide function-specific call graphs, while agCd exports graphs in Graphviz format for further analysis. For larger projects, agCv creates a full program call graph, giving you comprehensive insight into the binary’s function structure.

Stay tuned for tomorrow’s Radare2 challenge as we continue our exploration of advanced reverse engineering techniques!
