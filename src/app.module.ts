import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { EventEmitterModule } from '@nestjs/event-emitter'
import { ScheduleModule } from '@nestjs/schedule'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { AuthModule } from './auth/auth.module.js'
import { PasswordResetModule } from './auth/password-reset/password-reset.module.js'
import { CatalogsModule } from './catalogs/catalogs.module.js'
import { CategoriesModule } from './categories/categories.module.js'
import { TOO_MANY_REQUESTS_MESSAGE } from './common/http/throttle.js'
import { ContactModule } from './contact/contact.module.js'
import { ContentModule } from './content/content.module.js'
import { type Env, validateEnv } from './config/env.schema.js'
import { DatabaseModule } from './database/database.module.js'
import { ExchangeRateModule } from './exchange-rate/exchange-rate.module.js'
import { HealthController } from './health/health.controller.js'
import { OrdersModule } from './orders/orders.module.js'
import { ProductsModule } from './products/products.module.js'
import { QuotesModule } from './quotes/quotes.module.js'
import { ServiceStatusModule } from './status-guard/nest/index.js'
import { StorageModule } from './storage/storage.module.js'
import { TelegramModule } from './telegram/telegram.module.js'
import { UsersModule } from './users/users.module.js'

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnv }),
        // KODARY service status: 503 on every route while the project is suspended or inactive
        // (fail-open when KODARY is unreachable). Health and the Telegram webhook opt out.
        ServiceStatusModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService<Env, true>) => ({
                url: config.get('KODARY_STATUS_URL', { infer: true }),
            }),
        }),
        ThrottlerModule.forRoot({
            throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
            errorMessage: TOO_MANY_REQUESTS_MESSAGE,
        }),
        // Domain events (order.created, order.payment_submitted, order.status_changed,
        // contact.message_received); the Telegram bot listens to them.
        EventEmitterModule.forRoot(),
        ScheduleModule.forRoot(),
        DatabaseModule,
        StorageModule,
        AuthModule,
        ProductsModule,
        CategoriesModule,
        CatalogsModule,
        ContentModule,
        ExchangeRateModule,
        OrdersModule,
        QuotesModule,
        TelegramModule,
        UsersModule,
        PasswordResetModule,
        ContactModule,
    ],
    controllers: [HealthController],
    providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
