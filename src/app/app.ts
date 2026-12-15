import { Component, OnInit, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { delay, interval, of } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './app.html',
})
export class App implements OnInit {

  errors: Record<string, { message:string, type:string}> = {};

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

  ngOnInit() {


    interval(1000).pipe().subscribe((val) => {
      console.warn(val)
    })
  }
}
