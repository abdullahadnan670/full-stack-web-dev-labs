"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseTransformInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
let ResponseTransformInterceptor = class ResponseTransformInterceptor {
    logger = new common_1.Logger('RequestFlow');
    intercept(context, next) {
        const req = context
            .switchToHttp()
            .getRequest();
        const requestId = req.requestId ?? '-';
        const start = Date.now();
        this.logger.log(`[${requestId}] 3. Interceptor -> Before controller handler`);
        return next.handle().pipe((0, operators_1.tap)(() => {
            this.logger.log(`[${requestId}] 6. Interceptor -> After handler (${Date.now() - start}ms), wrapping response`);
        }), (0, operators_1.map)((data) => ({
            success: true,
            requestId,
            timestamp: new Date().toISOString(),
            data,
        })));
    }
};
exports.ResponseTransformInterceptor = ResponseTransformInterceptor;
exports.ResponseTransformInterceptor = ResponseTransformInterceptor = __decorate([
    (0, common_1.Injectable)()
], ResponseTransformInterceptor);
//# sourceMappingURL=response-transform.interceptor.js.map