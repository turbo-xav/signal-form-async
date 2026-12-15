import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormField,
  form,
  disabled,
  PathKind,
  required,
  SchemaPath,
  SchemaPathRules,
  validate
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { delay, distinctUntilChanged, of } from 'rxjs';
import { AppService, User } from './app-service';
import { toSignal } from '@angular/core/rxjs-interop';

export type UserModel = {
  name: string;
  email: string;
  level: number | null;
};

const USER_MODEL_INIT: UserModel = {
  name: '',
  email: '',
  level: null
};

export type UserField = keyof UserModel;

export type FieldError = {
  message: string;
  code: 'required' | 'invalid_format';
  fields: readonly UserField[];
};

//https://www.concretepage.com/angular-material/angular-material-custom-errorstatematcher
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
  private readonly appService = inject(AppService);

  private readonly model = signal<UserModel>(USER_MODEL_INIT);

  protected readonly userForm = form(this.model, (schema) => {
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

  private readonly levels = this.appService.getLevels();

  private readonly requireds = toSignal(this.appService.getRequiredFields(), { initialValue: [] });
  private readonly disableds = toSignal(this.appService.getDisabledFields(), { initialValue: [] });
  private readonly errors = toSignal(this.appService.getErrors(), { initialValue: [] });

  onSubmit(event: Event): void {
    event.preventDefault();
  }

  ngOnInit() {
    for (const [key, field] of this.userForm) {
      console.log(key, field().value());
    }

    of(1)
      .pipe(
        delay(4000)
      )
      .subscribe(() => {
        this.appService.markAsTouchedAndDirty(this.userForm);
        this.appService.markAsTouchedAndDirty(this.userForm.name);
      });

    this.appService.getBackEndObject()
      .pipe(
        distinctUntilChanged((previousUser: User, nextUser: User) => {
          return JSON.stringify(previousUser) === JSON.stringify(nextUser);
        })
      )
      .subscribe((user) => {
        this.model.set({
          name: user.name,
          email: user.email,
          level: user.level?.id ?? null,
        });
      });
  }

  protected resetForm() {
    this.userForm().reset({ ...USER_MODEL_INIT });
  }
}
