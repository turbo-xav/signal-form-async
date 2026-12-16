export type Level = {
  id: number;
  name: string;
};

export type User = {
  name: string;
  firstname: string;
  email: string;
  level: Level;
};

export type UserModel = {
  name: string;
  firstname: string;
  email: string;
  level: number | null;
};

export type UserField = keyof UserModel;

export type FieldError = {
  message: string;
  code: 'required' | 'invalid_format';
  fields: readonly UserField[];
};