import { repoFile } from '@/lib/repo';

export function SourceLink({ path, label }: { path: string; label: string }) {
  return (
    <a className="src" href={repoFile(path)} target="_blank" rel="noreferrer" title={path}>
      <span aria-hidden>{'</>'}</span>
      {label}
    </a>
  );
}
