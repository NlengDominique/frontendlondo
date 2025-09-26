import { Component, inject, Input, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/auth.interface';
import { MenuBar } from "../menu-bar/menu-bar";
import { Sidebar } from "../sidebar/sidebar";
import { CommonModule } from '@angular/common';
import {PlantListComponent} from '../plant-list/plant-list';
import { Plant } from "../../Pages/plant/plant";
import { ToastContainerComponent } from "../toast-container/toast-container";




@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.css',
  imports: [MenuBar, Sidebar, CommonModule, PlantListComponent, Plant, ToastContainerComponent]
})
export class Home  {


  currentUser :User | undefined | null = undefined
  private authService = inject(AuthService)

  @Input() activeMenu = ''

  user$ = this.authService.getUser();

  logout(){
    this.authService.logout()

  }

}
