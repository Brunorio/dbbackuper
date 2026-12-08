import { execFileSync } from 'child_process';
import BackupGenerator, { FileGenerateInfo } from '..';

export default class PgDumpProviderBackupGenerator extends BackupGenerator {

  async generate(): Promise<FileGenerateInfo> {
    const filename = `${this.generateBackupName()}.dump`;
    const pathfile = `${this.pathFolder}/${filename}`;

    execFileSync(
      'pg_dump',
      [
        '--host', this.credentials.host,
        '--port', String(this.credentials.port),
        '--username', this.credentials.user,
        '--dbname', this.credentials.database,
        '--no-password',
        '-Fc',
        '-Z', '6',
        '--file', pathfile,
      ],
      {
        env: {
          ...process.env,
          PGPASSWORD: this.credentials.password,
        },
      }
    );

    return { pathfile, filename, compressed: true };
  }
}
