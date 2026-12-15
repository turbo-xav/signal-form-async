import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-root',
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './app.html',
})
export class App {
  readonly levels = [
    { id: 1, name: 'Débutant' },
    { id: 2, name: 'Intermédiaire' },
    { id: 3, name: 'Avancé' },
  ];

  readonly model = signal({ name: '', email: '', level: null as number | null });
  readonly userForm = form(this.model);

  onSubmit(event: Event): void {
    event.preventDefault();
  }
}
