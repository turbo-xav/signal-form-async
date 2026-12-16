import { Service } from '@angular/core';
import { BehaviorSubject, delay, interval, Observable, of, switchMap } from 'rxjs';
import type { FieldTree } from '@angular/forms/signals';

export type User = {
  name: string;
  firstname: string;
  email: string;
  level:{ id: number, name:string}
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


const LEVELS_INIT = [
  { id: 1, name: 'Débutant' },
  { id: 2, name: 'Intermédiaire' },
  { id: 3, name: 'Avancé' },
] as const;
const REQUIRED_FIELDS_INIT = ['name', 'firstname', 'level'] as const satisfies readonly UserField[];
const DISABLED_FIELDS_INIT = ['email'] as const satisfies readonly UserField[];
const ERRORS_INIT = [
  {
    message: 'name pas bon',
    code: 'invalid_format',
    fields: ['name'],
  },
] as const satisfies readonly FieldError[];




@Service()
export class AppService {
  private readonly disabledFieldsSubject = new BehaviorSubject<readonly UserField[]>(DISABLED_FIELDS_INIT);
  private readonly requiredFieldsSubject = new BehaviorSubject<readonly UserField[]>(REQUIRED_FIELDS_INIT);
  private readonly errorsSubject = new BehaviorSubject<readonly FieldError[]>(ERRORS_INIT);

  private readonly levels = LEVELS_INIT;

  getLevels() {
    return of(this.levels);
  }

  getDisabledFields(): Observable<readonly UserField[]> {
    return this.disabledFieldsSubject.asObservable().pipe(delay(1000));
  }

  getRequiredFields(): Observable<readonly UserField[]> {
    return this.requiredFieldsSubject.asObservable().pipe(delay(500));
  }

  getErrors(): Observable<readonly FieldError[]> {
    return this.errorsSubject.asObservable().pipe(delay(1500));
  }

  clearErrors(): void {
    this.errorsSubject.next([]);
  }

  clearRequireds(): void {
    this.requiredFieldsSubject.next([]);
  }

  clearDisabled(): void {
    this.disabledFieldsSubject.next([]);
  }

  // TValue décrit la valeur du formulaire ou du champ; TKey en décrit la clé (nom ou index).
  // FieldTree permet ainsi de passer le formulaire entier comme un champ individuel.
  markAsTouchedAndDirty<TValue, TKey extends string | number>(
    formOrField: FieldTree<TValue, TKey>,
  ): void {
    formOrField().markAsTouched();
    //formOrField().markAsDirty();
  }

  getCurrentUser(): Observable<User> {
    return interval(2000).pipe(
      switchMap(() =>
        of({
          name: 'name',
          firstname: 'firstname',
          email: 'monemail@gmail.com',
          level: this.levels[Math.round(Math.random() * 2)],
        }),
      ),
    );
  }
}
