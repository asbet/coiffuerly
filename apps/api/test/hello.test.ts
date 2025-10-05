// apps/api/test/hello.test.ts
// import { createServer } from '@graphql-yoga/node';
// import request from 'supertest';

// const server = createServer({
//   schema: {
//     typeDefs: `
//       type Query { hello: String }
//     `,
//     resolvers: {
//       Query: { hello: () => 'Hello Test' },
//     },
//   },
// });

// describe('GraphQL API', () => {
//   it('should return hello', async () => {
//     const response = await request(server).post('/graphql').send({
//       query: `{ hello }`,
//     });
//     expect(response.body.data.hello).toBe('Hello Test');
//   });
// });
