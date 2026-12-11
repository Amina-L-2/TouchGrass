import { Component, input, output  } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-pledge-button',
  styleUrl: './pledge-button.component.css',
  templateUrl: './pledge-button.component.html',
})
export class PledgeButtonComponent {
  // input(): data comes <DOWN> from the parent
  caseTitle = input.required<string>();

  // output(): events go <UP> to the parent.
  pledged = output<string>();

  onClick(): void {
    // emit() sends the value, the parent element receives it as $event
    this.pledged.emit(this.caseTitle());
  }
}