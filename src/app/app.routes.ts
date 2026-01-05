import { Routes } from '@angular/router';
import { Home } from './Pages/home/home';
import { InventoryComponent } from './Pages/inventory/inventory';
import { Bill } from './Pages/bill/bill';
import { Customer } from './Pages/customer/customer';

export const routes: Routes = [
    {
        path: 'home',
        component: Home
    },{
        path:'inventory',
        component:InventoryComponent
    },{
        path:'bill',
        component:Bill
    },{
        path:'customer',
        component:Customer
    }
    ,{
        path:'',
        redirectTo:'home',
        pathMatch:'full'
    }
];
