
process.env.JWT_SECRET = 'e2e-test-secret';

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { vi } from 'vitest';

const mockPrisma = {
  book: {
    findMany: vi.fn(),
    count: vi.fn(),
  },
  genre: {
    findMany: vi.fn(),
  },
  space: {
    findUnique: vi.fn(),
  },
  booking: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
  },
};

describe('Library API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    vi.clearAllMocks();

    mockPrisma.book.findMany.mockResolvedValue([
      {
        id: 1,
        title: 'Test Book',
        author: 'Test Author',
        genreId: 1,
        genre: { id: 1, name: 'Mystery' },
      },
    ]);

    mockPrisma.book.count.mockResolvedValue(1);

    mockPrisma.genre.findMany.mockResolvedValue([
      {
        id: 1,
        name: 'Mystery',
        _count: { books: 1 },
      },
    ]);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET / should return Hello World', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /books should return paginated books', async () => {
    const response = await request(app.getHttpServer())
      .get('/books')
      .expect(200);

    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].title).toBe('Test Book');
    expect(response.body.meta.total).toBe(1);
  });

  it('GET /genres should return genres', async () => {
    const response = await request(app.getHttpServer())
      .get('/genres')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe('Mystery');
  });

  it('POST /books should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .send({})
      .expect(401);
  });

  it('POST /bookings should reject overlapping bookings', async () => {
    const jwtService = app.get(JwtService);

const token = jwtService.sign(
  {
    sub: 1,
    email: 'patron@example.com',
    role: 'PATRON',
  },
  {
    secret: 'e2e-test-secret',
  },
);

    const bookingPayload = {
      spaceId: 1,
      startTime: '2026-12-10T10:00:00.000Z',
      endTime: '2026-12-10T12:00:00.000Z',
    };

    mockPrisma.space.findUnique.mockResolvedValue({
      id: 1,
      name: 'Main Reading Room',
    });

    mockPrisma.booking.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 10 });

    mockPrisma.booking.create.mockResolvedValue({
      id: 10,
      userId: 1,
      spaceId: 1,
      ...bookingPayload,
    });

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send(bookingPayload)
      .expect(201);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send(bookingPayload)
      .expect(409);

    expect(mockPrisma.booking.create).toHaveBeenCalledOnce();
  });
});
