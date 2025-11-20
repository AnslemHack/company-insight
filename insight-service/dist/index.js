import 'dotenv/config';
import Hapi from '@hapi/hapi';
import { queryRoute } from './routes/query.js';
import { dbPlugin } from './database/dbPlugin.js';
const init = async () => {
    const port = parseInt(process.env.PORT || '3000', 10);
    const host = process.env.HOST || 'localhost';
    const server = Hapi.server({
        port,
        host,
    });
    await server.register(dbPlugin);
    server.route(queryRoute);
    await server.start();
    console.log('Server running on %s', server.info.uri);
    process.on('SIGTERM', async () => {
        console.log('SIGTERM received, shutting down gracefully');
        await server.stop();
        process.exit(0);
    });
    process.on('SIGINT', async () => {
        console.log('SIGINT received, shutting down gracefully');
        await server.stop();
        process.exit(0);
    });
};
process.on('unhandledRejection', (err) => {
    console.log(err);
    process.exit(1);
});
init();
//# sourceMappingURL=index.js.map