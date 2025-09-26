import { Component } from '@angular/core';
import { MenuBar } from "../menu-bar/menu-bar";
import { Sidebar } from "../sidebar/sidebar";
import {PlantListComponent} from '../plant-list/plant-list';
import { ToastContainerComponent } from "../toast-container/toast-container";




@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.css',
  imports: [MenuBar, Sidebar, PlantListComponent, ToastContainerComponent]
})
export class Home  { 

}
