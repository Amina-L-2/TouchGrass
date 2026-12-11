import { Component, signal } from '@angular/core';
// ★ CHANGE 10 (input/output): import the CHILD component so the parent template can use it
import { PledgeButtonComponent } from '../pledge-button/pledge-button.component';

@Component({
  imports: [PledgeButtonComponent],
  selector: 'app-cases',
  styleUrl: './cases.component.css',
  templateUrl: './cases.component.html',
})
export class CasesComponent {
  // (signal): the PARENT's own state. When .set()/.update() runs,
  // the template that reads pledgeCount() / lastPledge() refreshes on its own
  pledgeCount = signal(0);
  lastPledge = signal('');

  // (output): receives the value the child emits (it is $event in the template)
  onPledge(caseTitle: string): void {
    this.lastPledge.set(caseTitle);
    this.pledgeCount.update(n => n + 1);
  }
}