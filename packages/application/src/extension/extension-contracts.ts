export interface FileSystem {
  exists(path: string): Promise<boolean>;
  read(path: string): Promise<string>;
  write(path: string, content: string): Promise<void>;
  mkdir?(path: string): Promise<void>;
  remove?(path: string): Promise<void>;
  list?(path: string): Promise<string[]>;
  realpath?(path: string): Promise<string>;
  isSymbolicLink?(path: string): Promise<boolean>;
}
