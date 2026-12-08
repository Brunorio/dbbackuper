import IConnectionResolver from "../connection-resolver.interface";
import DatabaseConnection, { DatabaseType, DbTask } from "../../interfaces/database-credentials";
import mysql from 'mysql2/promise';
import { Client as PgClient } from 'pg';

export default class EntireDatabaseResolver implements IConnectionResolver {
    shouldUse(task: DbTask): boolean {
        return task.database === '' || task.database === undefined;
    }

    async resolve(task: DbTask): Promise<DatabaseConnection[]> {
        const dbType: DatabaseType = task.type ?? 'mysql';

        switch (dbType) {
            case 'mysql':
            case 'mariadb':
                return this.resolveMysqlDatabases(task, dbType);
            case 'postgresql':
            case 'postgres':
                return this.resolvePostgresDatabases(task, dbType);
            default:
                throw new Error(`Unsupported database type "${dbType}" for entire database resolution.`);
        }
    }

    private async resolveMysqlDatabases(task: DbTask, dbType: DatabaseType): Promise<DatabaseConnection[]> {
        const connection = await mysql.createConnection({
            host: task.host,
            user: task.user,
            password: task.password,
            port: task.port,
        });

        try {
            const [databases] = await connection.query("SHOW DATABASES WHERE `Database` NOT IN ('information_schema', 'performance_schema', 'sys', 'mysql')");
            return (databases as any[]).map(({ Database }: { Database: string }) => ({
                name: task.name,
                user: task.user,
                password: task.password,
                host: task.host,
                port: task.port,
                database: Database,
                type: dbType,
            }));
        } finally {
            await connection.end();
        }
    }

    private async resolvePostgresDatabases(task: DbTask, dbType: DatabaseType): Promise<DatabaseConnection[]> {
        const client = new PgClient({
            host: task.host,
            user: task.user,
            password: task.password,
            port: task.port,
            database: 'postgres',
        });

        await client.connect();

        try {
            const result = await client.query<{ datname: string }>(
                "SELECT datname FROM pg_database WHERE datistemplate = false AND datallowconn = true"
            );
            return result.rows.map(({ datname }) => ({
                name: task.name,
                user: task.user,
                password: task.password,
                host: task.host,
                port: task.port,
                database: datname,
                type: dbType,
            }));
        } finally {
            await client.end();
        }
    }
}