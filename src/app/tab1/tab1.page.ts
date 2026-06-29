import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { location, locationOutline, map, navigate } from 'ionicons/icons';

interface LocationRecord {
  id: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  recordedAt: string;
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    CommonModule,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class Tab1Page {
  locations: LocationRecord[] = [];
  isCapturing = false;
  errorMessage = '';

  private readonly storageKey = 'registered-locations';

  constructor() {
    addIcons({ location, locationOutline, map, navigate });
    this.locations = this.loadLocations();
  }

  get latestLocation(): LocationRecord | undefined {
    return this.locations[0];
  }

  captureLocation(): void {
    this.errorMessage = '';

    if (!navigator.geolocation) {
      this.errorMessage = 'Este dispositivo no tiene GPS o geolocalizacion disponible.';
      return;
    }

    this.isCapturing = true;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const record: LocationRecord = {
          id: this.createLocationId(),
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude,
          recordedAt: new Date().toISOString(),
        };

        this.locations = [record, ...this.locations];
        this.saveLocations();
        this.isCapturing = false;
      },
      (error) => {
        this.errorMessage = this.getGeolocationError(error);
        this.isCapturing = false;
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      },
    );
  }

  clearLocations(): void {
    this.locations = [];
    localStorage.removeItem(this.storageKey);
  }

  mapUrl(location: LocationRecord): string {
    return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
  }

  formatCoordinate(value: number): string {
    return value.toFixed(6);
  }

  private loadLocations(): LocationRecord[] {
    const savedLocations = localStorage.getItem(this.storageKey);

    if (!savedLocations) {
      return [];
    }

    try {
      return JSON.parse(savedLocations) as LocationRecord[];
    } catch {
      localStorage.removeItem(this.storageKey);
      return [];
    }
  }

  private saveLocations(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.locations));
  }

  private createLocationId(): string {
    return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  private getGeolocationError(error: GeolocationPositionError): string {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return 'Activa el permiso de ubicacion para poder registrar tu posicion.';
      case error.POSITION_UNAVAILABLE:
        return 'No se pudo obtener la ubicacion actual. Intenta moverte a una zona con mejor senal.';
      case error.TIMEOUT:
        return 'El GPS tardo demasiado en responder. Intentalo de nuevo.';
      default:
        return 'Ocurrio un problema al leer la ubicacion.';
    }
  }
}
