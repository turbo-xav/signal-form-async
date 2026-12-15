import { Service, signal } from '@angular/core';
import { FieldError, UserField } from './app';
import { delay, interval, Observable, of, switchMap } from 'rxjs';
import type { FieldTree } from '@angular/forms/signals';

export type User = {
  name: string;
  email: string;
  level:{ id: number, name:string}
};


@Service()
export class AppService {
  private readonly levels = [
    { id: 1, name: 'Débutant' },
    { id: 2, name: 'Intermédiaire' },
    { id: 3, name: 'Avancé' },
  ];

  getLevels(){
    return signal(this.levels)
  }

  getDisabledFields(): Observable<UserField[]> {
    return of(['email'] as UserField[]).pipe(delay(1000));
  }

  getRequiredFields(): Observable<UserField[]> {
    return of(['name', 'level'] as UserField[]).pipe(delay(2000));
  }

  getErrors(): Observable<FieldError[]> {
    return of([
      {
        message: 'name pas bon',
        code: 'invalid_format',
        fields: ['name'],
      },
    ] as FieldError[]).pipe(delay(3000));
  }

  markAsTouchedAndDirty<TValue, TKey extends string | number>(
    formOrField: FieldTree<TValue, TKey>,
  ): void {
    formOrField().markAsTouched();
    //formOrField().markAsDirty();
  }

  getBackEndObject(): Observable<User> {
    return interval(1000).pipe(
      switchMap(() =>
        of({
          name: 'name',
          email: 'monemail@gmail.com',
          level: this.levels[Math.round(Math.random() * 2)],
        }),
      ),
    );
  }
}
