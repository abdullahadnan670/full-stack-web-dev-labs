"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.configureApp = configureApp;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
function configureApp(app) {
    app.enableCors();
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
    }));
    return app;
}
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    configureApp(app);
    await app.listen(3000);
    console.log('TechVault NestJS API running on http://localhost:3000');
}
if (require.main === module) {
    bootstrap();
}
//# sourceMappingURL=main.js.map