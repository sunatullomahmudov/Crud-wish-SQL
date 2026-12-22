import { Router } from 'express';
import {
  createUser, deleteUser, getUser, listDepartments, listUsers, updateStatus, updateUser,
} from '../controllers/users.controller.js';

export const api = Router();

api.get('/users', listUsers);
api.get('/users/:id', getUser);
api.post('/users', createUser);
api.patch('/users/:id', updateUser);
api.delete('/users/:id', deleteUser);
api.patch('/users/:id/status', updateStatus);
api.get('/departments', listDepartments);
