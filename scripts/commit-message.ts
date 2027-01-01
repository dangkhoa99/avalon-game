// Run by .githooks/commit-msg with the path of the message file. The rule is agent/rules/commits.md.

const RULE_FILE = `${import.meta.dir}/../agent/rules/commits.md`;
const SUBJECT =
  /^(?:feat|fix|refactor|perf|test|docs|style|build|ci|chore)\(([a-z0-9]+(?:,[a-z0-9]+)*)\)!?: (\S.*)$/;
const WRITTEN_BY_GIT = /^(?:Merge |Revert ")/;
const SIGNATURE = /^(?:co-authored-by:|\W*generated (?:with|by)\b)/i;

/** The scopes are the first column of the "Scopes" table, so the rule file stays the only list. */
export const readScopes = (rule: string): Set<string> => {
  const section = rule.split(/^## /m).find((part) => part.startsWith('Scopes')) ?? '';
  const cells = section.split('\n').map((line) => line.split('|')[1] ?? '');

  return new Set(
    cells.flatMap((cell) => [...cell.matchAll(/`([a-z0-9]+)`/g)].map(([, name]) => name)),
  );
};

export const findProblems = (message: string, scopes: Set<string>): string[] => {
  const lines = message.split('\n').filter((line) => !line.startsWith('#'));
  const subject = lines.find((line) => line.trim() !== '') ?? '';

  const problems = lines
    .filter((line) => SIGNATURE.test(line))
    .map((line) => `remove the signature "${line}"`);

  if (WRITTEN_BY_GIT.test(subject)) {
    return problems;
  }

  const [, names, description] = SUBJECT.exec(subject) ?? [];

  if (!names || !description) {
    return [`"${subject}" is not <type>(<scope>): <description>`, ...problems];
  }

  const unknown = names.split(',').filter((name) => !scopes.has(name));

  if (unknown.length > 0) {
    problems.push(`unknown scope ${unknown.join(', ')}; known: ${[...scopes].join(', ')}`);
  }

  if (/^[A-Z]/.test(description)) {
    problems.push('start the description in lower case');
  }

  if (description.trimEnd().endsWith('.')) {
    problems.push('drop the final period');
  }

  return problems;
};

if (import.meta.main) {
  const [message, rule] = await Promise.all(
    [process.argv[2], RULE_FILE].map((path) => Bun.file(path).text()),
  );
  const problems = findProblems(message, readScopes(rule));

  if (problems.length > 0) {
    console.error('Commit refused, see agent/rules/commits.md:');
    console.error(problems.map((problem) => `  - ${problem}`).join('\n'));
    process.exit(1);
  }
}
