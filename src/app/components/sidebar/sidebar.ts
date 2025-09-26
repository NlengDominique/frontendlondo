import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SIDE_BAR_DATA } from '../../utils/NavItem';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  private authService = inject(AuthService);
  private router = inject(Router);

  @Input() activeMenu = '';

  user$ = this.authService.getUser();

  sideBarData = SIDE_BAR_DATA;

  navigate(path: string) {
    this.router.navigate([path]);
  }
}
