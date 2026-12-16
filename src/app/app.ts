import { Component, inject, signal } from '@angular/core';
import {
  FormField,
  form,
  disabled,
  type FieldTree,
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
import { distinctUntilChanged, tap } from 'rxjs';
import { AppService } from './app-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { JsonPipe } from '@angular/common';
import type { Level, User, UserField, UserModel } from './user.models';

const USER_MODEL_INIT: UserModel = {
  name: '',
  firstname:'',
  email: '',
  level: null
};

const USER_FIELDS = [
  'name',
  'firstname',
  'email',
  'level',
] as const satisfies readonly UserField[];

const toUserModel = (user: User): UserModel => {
  return {
    name: user.name,
    firstname: user.firstname,
    email: user.email,
    level: user.level ?? null,
  };
}


const sleep = (durationMs: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, durationMs));
}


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
  imports: [
    FormField,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    JsonPipe,
  ],
  providers: [/*{ provide: ErrorStateMatcher, useClass: ShowAllSignalErrorsMatcher }*/],
  templateUrl: './app.html',
})
export class App {
  private readonly appService = inject(AppService);
  // toSignal expose les émissions des observables comme des valeurs réactives utilisables dans le composant.
  private readonly levels = toSignal(this.appService.getLevels());
  // Ces valeurs initiales évitent un état undefined avant la première émission de ces observables.
  private readonly requireds = toSignal(this.appService.getRequiredFields(), {
    initialValue: [] as readonly UserField[],
  });
  private readonly disableds = toSignal(this.appService.getDisabledFields(), {
    initialValue: [] as readonly UserField[],
  });
  private readonly errors = toSignal(this.appService.getErrors(), { initialValue: [] });

  // Ce signal inscriptible est la source de vérité : Signal Forms synchronise ses champs avec lui.
  private readonly model = signal<UserModel>(USER_MODEL_INIT);

  //protected readonly currentUser = signal<User | null>(null);
  protected readonly currentUser = toSignal<User>(this.appService.getCurrentUser().pipe(
    // Évite de réécrire le modèle lorsque deux objets backend successifs ont le même contenu.
    distinctUntilChanged((previousUser: User, nextUser: User) => {
      return JSON.stringify(previousUser) === JSON.stringify(nextUser);
    }),
    tap((user: User) => {
      this.model.set(toUserModel(user));
    })
  ));

  protected readonly compareLevels = (first: Level | null, second: Level | null): boolean =>
    first?.id === second?.id;


  protected readonly userForm = form(this.model, (schema) => {
    const addFieldRules = <Field extends UserField>(field: Field): void => {
      const fieldPath = schema[field] as SchemaPath<
        UserModel[Field],
        SchemaPathRules.Supported,
        PathKind.Child
      >;

      // Les règles sont enregistrées pour chaque champ; when suit les signaux et active chaque règle à la demande.
      required(fieldPath, {
        when: () => this.requireds().includes(field),
        message: 'Ce champ est obligatoire.',
      });

      disabled(fieldPath, {
        when: () => this.disableds().includes(field),
      });

      // Le validateur lit le signal d'erreurs; chaque émission met donc à jour les erreurs du champ ciblé.
      validate(fieldPath, () => {
        const fieldErrors = this.errors().filter((error) => error.fields.includes(field));

        return fieldErrors.length > 0
          ? fieldErrors.map(({ code, message }) => ({ kind: code, message }))
          : undefined;
      });
    };

    // Parcourir les clés du modèle garantit qu'un champ pourra devenir requis ou désactivé plus tard.
    for (const field of USER_FIELDS) {
      addFieldRules(field);
    }
  });

  blockSubmit(event: Event): void {
    event.preventDefault();
  }

  // TValue décrit la valeur du formulaire ou du champ; TKey en décrit la clé (nom ou index).
  // FieldTree permet ainsi de passer le formulaire entier comme un champ individuel.
  protected markAsTouchedAndDirty<TValue, TKey extends string | number>(
    formOrField: FieldTree<TValue, TKey>,
  ): void {
    formOrField().markAsTouched();
    // formOrField().markAsDirty();
  }

  protected async applyTouchedAndDirty(): Promise<void> {
    this.markAsTouchedAndDirty(this.userForm.email);
    await sleep(500);
    this.markAsTouchedAndDirty(this.userForm);

  }

  protected async resetFormAndRules(): Promise<void> {
    this.appService.clearRequireds();
    await sleep(500);
    this.appService.clearDisabled();
    await sleep(500);
    this.appService.clearErrors();
    await sleep(500);

    //this.userForm().reset({ ...USER_MODEL_INIT });
  }
}
