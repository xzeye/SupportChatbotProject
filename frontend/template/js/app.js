// Основной модуль приложения
import { carsData } from './carsData.js';
import { displayCars } from './carDisplay.js';
document.addEventListener('DOMContentLoaded', () => {
    try {
        displayCars(carsData);        console.log('Приложение успешно инициализировано');
    } catch (error) {
        console.error('Ошибка при инициализации приложения:', error);
    }
});