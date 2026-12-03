const aliases: Record<string, string[]> = {
    Java: [],
    Spring: [],
    Hibernate: [],
    Vue: ["vue.js", "vuejs"],
    "C#": ["csharp"],
    "Spring Boot": ["spring-boot"],
    React: ["reactjs", "react.js"],
    TypeScript: ["ts"],
    JavaScript: ["js", "ecmascript"],
    "Node.js": ["nodejs", "node"],
    Python: [],
    Django: [],
    Flask: [],
    FastAPI: [],
    Express: ["express.js"],
    PostgreSQL: ["postgres"],
    SQL: [],
    Docker: [],
    Kubernetes: ["k8s"],
    Git: [],
    GitHub: [],
    GitLab: [],
    "REST API": ["restful api"],
    "UI/UX": ["ux/ui"],
    "QA / Testing": ["qa", "testing"],
    "C++": ["cpp"],
    Go: ["golang"],
    PHP: [],
};

const names = new Map<string, string>();
const patterns = Object.entries(aliases).map(([name, synonyms]) => {
    const terms = [name, ...synonyms];
    for (const term of terms) names.set(term.toLowerCase(), name);
    const alternatives = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    // Keep punctuation inside technology names, e.g. C++, Node.js and C#.
    const pattern = new RegExp(
        `(?<![\\p{L}\\p{N}_+#]|[\\p{L}\\p{N}]\\.)(?:${alternatives})(?![\\p{L}\\p{N}_+#]|\\.[\\p{L}\\p{N}])`, "iu"
    );
    return { name, pattern };
});

export function canonicalSkill(value: string) {
    const key = value.trim().toLowerCase();
    return names.get(key) ?? key;
}

export function skillsInText(text: string) {
    return patterns.filter(({ pattern }) => pattern.test(text)).map(({ name }) => name);
}
