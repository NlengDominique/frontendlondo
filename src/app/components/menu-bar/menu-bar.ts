import { Component, ElementRef, HostListener, inject, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Sidebar } from '../sidebar/sidebar'; 

@Component({
  selector: 'app-menu-bar',
  standalone: true,
  imports: [CommonModule, Sidebar],
  templateUrl: './menu-bar.html',
})
export class MenuBar {
  private authService = inject(AuthService);
  private elementRef = inject(ElementRef);
  @Input() activeMenu = '';

  openSideMenu = signal(false);
  showDropDown = signal(false);

  user = this.authService.getUser(); 

  toggleSideMenu() {
    this.openSideMenu.update(v => !v);
  }

  toggleDropDown() {
    this.showDropDown.update(v => !v);
  }
logout() {
    this.authService.logout();
  }


  @HostListener('document:mousedown', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (this.showDropDown() && this.elementRef.nativeElement) {
      const clickedInside = this.elementRef.nativeElement.contains(event.target);
      if (!clickedInside) {
        this.showDropDown.set(false);
      }
    }
  }
}
