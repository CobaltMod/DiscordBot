import { readdir } from "node:fs/promises";
import { join } from "node:path";
const DEFAULT_EXTENSIONS = [".js", ".ts"];
export const collectFiles = async (directory, extensions = DEFAULT_EXTENSIONS) => {
    const entries = await readdir(directory, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
        const fullPath = join(directory, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await collectFiles(fullPath, extensions)));
            continue;
        }
        const isMatch = entry.isFile() &&
            extensions.some((ext) => entry.name.endsWith(ext)) &&
            !entry.name.endsWith(".d.ts");
        if (isMatch) {
            files.push(fullPath);
        }
    }
    return files;
};
//# sourceMappingURL=loader.js.map