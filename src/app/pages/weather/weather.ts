import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule, FormsModule, MatProgressSpinnerModule],
  templateUrl: './weather.html',
})
export class Weather {

  city: string = '';
  weather: any = null;
  forecast: any[] = [];
  loading = false;
  errorMessage: string = '';

  weatherCodes: any = {
    0: 'Clear Sky',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Fog',
    51: 'Drizzle',
    61: 'Rain',
    71: 'Snow',
    95: 'Thunderstorm'
  };

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  getWeather() {

    if (!this.city.trim()) {
      this.errorMessage = 'Please enter a city name';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.weather = null;
    this.forecast = [];

    console.log('Searching for city:', this.city);

    // Get Coordinates
    this.http.get<any>(
      `https://geocoding-api.open-meteo.com/v1/search?name=${this.city}&count=1`
    ).subscribe({

      next: (geoData) => {
        console.log('Geocoding response:', geoData);

        if (!geoData.results || geoData.results.length === 0) {
          this.loading = false;
          this.errorMessage = 'City not found. Please try another city.';
          console.warn('No results found for city:', this.city);
          this.cdr.markForCheck();
          return;
        }

        const location = geoData.results[0];
        console.log('Location found:', location);

        // Get Weather
        this.http.get<any>(
          `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`
        ).subscribe({

          next: (weatherData) => {
            console.log('Weather response:', weatherData);

            this.weather = {
              city: location.name,
              country: location.country,
              temperature: weatherData.current.temperature_2m,
              condition:
                this.weatherCodes[weatherData.current.weather_code] || 'Unknown',
              wind: weatherData.current.wind_speed_10m
            };

            this.forecast = weatherData.daily.time.map(
              (day: string, index: number) => ({
                date: day,
                maxTemp: weatherData.daily.temperature_2m_max[index],
                minTemp: weatherData.daily.temperature_2m_min[index],
                condition:
                  this.weatherCodes[
                    weatherData.daily.weather_code[index]
                  ] || 'Unknown'
              })
            ).slice(0, 5);

            this.loading = false;
            console.log('Weather data loaded successfully');
            console.log('Weather object:', this.weather);
            console.log('Loading state:', this.loading);
            this.cdr.markForCheck();
          },

          error: (err) => {
            this.loading = false;
            this.errorMessage = 'Error fetching weather data. Please try again.';
            console.error('Weather API error:', err);
            this.cdr.markForCheck();
          }
        });
      },

      error: (err) => {
        this.loading = false;
        this.errorMessage = 'Failed to fetch location. Please check your internet connection.';
        console.error('Geocoding API error:', err);
        this.cdr.markForCheck();
      }
    });
  }
}