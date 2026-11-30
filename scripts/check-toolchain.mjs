const [major,minor]=process.versions.node.split('.').map(Number);
if(!((major===22&&minor>=13)||(major===24&&minor>=3)||major>=26))throw new Error(`Unsupported Node ${process.versions.node}; use Node 24.14.0 (or a package.json-supported version).`);
console.log(`Node ${process.versions.node}: supported.`);
