import { jest } from '@jest/globals';
export const prismaMock: { 
  user: { 
    findUnique: ReturnType<typeof jest.fn>, 
    create: ReturnType<typeof jest.fn>,
    update: ReturnType<typeof jest.fn> 
  } 
} = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};
