import { Component, OnInit, signal } from '@angular/core';
import { FormField, form, disabled, PathKind, required, SchemaPath, SchemaPathRules, validate } from '@angular/forms/signals';
import type { Field } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { delay, interval, of, tap } from 'rxjs';

type UserModel = {
  name: string;
  email: string;
  level: number | null;
};

const USER_MODEL_INIT: UserModel = {
  name: '',
  email: '',
  level: null
};

type UserField = keyof UserModel;

type FieldError = {
  message: string;
  code: 'required' | 'invalid_format';
  fields: readonly UserField[];
};

/*class ShowAllSignalErrorsMatcher extends ErrorStateMatcher {
  override isSignalErrorState(field: Field<unknown> | null): boolean {
    const isInvalidFormat: boolean = (field?.().errors().some((error) => error.kind === 'invalid_format')) ?? false;
    const isInvalid: boolean = field?.().invalid() ?? false;
    const isDirty: boolean = field?.().dirty() ?? false;
    return ((isInvalid && isInvalidFormat) ?? false) || isDirty;
  }
}*/

@Component({
  selector: 'app-root',
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  providers: [/*{ provide: ErrorStateMatcher, useClass: ShowAllSignalErrorsMatcher }*/],
  templateUrl: './app.html',
})
export class App implements OnInit {
  readonly model = signal<UserModel>(USER_MODEL_INIT);

  readonly userForm = form(this.model, (schema) => {
    const addFieldRules = <Field extends UserField>(field: Field): void => {
      const fieldPath = schema[field] as SchemaPath<
        UserModel[Field],
        SchemaPathRules.Supported,
        PathKind.Child
      >;

      required(fieldPath, {
        when: () => this.requireds().includes(field),
        message: 'Ce champ est obligatoire.',
      });

      disabled(fieldPath, {
        when: () => this.disableds().includes(field),
      });

      validate(fieldPath, () => {
        const fieldErrors = this.errors().filter((error) => error.fields.includes(field));

        return fieldErrors.length > 0
          ? fieldErrors.map(({ code, message }) => ({ kind: code, message }))
          : undefined;
      });
    };

    for (const field of Object.keys(this.model()) as UserField[]) {
      addFieldRules(field);
    }
  });

  readonly levels = [
    { id: 1, name: 'Débutant' },
    { id: 2, name: 'Intermédiaire' },
    { id: 3, name: 'Avancé' },
  ];

  readonly requireds = signal<readonly UserField[]>([]);
  readonly disableds = signal<readonly UserField[]>([]);
  readonly errors = signal<readonly FieldError[]>([]);

  onSubmit(event: Event): void {
    event.preventDefault();
  }

  ngOnInit() {
    of(1)
      .pipe(
        delay(1000),
        tap(() => {
          this.requireds.set(['name', 'level']);
        }),
        delay(1000),
        tap(() => {
          this.userForm.name().markAsTouched();
          this.userForm.name().markAsDirty();
        }),
        delay(1000),
        tap(() => {
          this.userForm.level().markAsTouched();
          this.userForm.level().markAsDirty();
        }),
        delay(1000),
        tap(() => {
          this.disableds.set(['email']);
        })
      )
      .subscribe((val) => {
        this.errors.set([
          {
            message: 'name pas bon',
            code: 'invalid_format',
            fields: ['name'],
          },
        ]);
      });
  }

  protected resetForm() {
    this.userForm().reset({...USER_MODEL_INIT});
  }
}
