export function displayCars(carsData) {
    try {
        const carsGrid = document.querySelector('.cars-grid');
        
        if (!carsGrid) {
            throw new Error('Элемент .cars-grid не найден на странице');
        }
        
        if (!Array.isArray(carsData) || carsData.length === 0) {
            carsGrid.innerHTML = '<p class="no-cars">Нет доступных автомобилей</p>';
            return;
        }
        
        carsGrid.innerHTML = '';
        
        carsData.forEach(car => {
            const carItem = createCarCard(car);
            carsGrid.appendChild(carItem);
        });
        
    } catch (error) {
        console.error('Ошибка при отображении автомобилей:', error);
        throw error;
    }
}

function createCarCard(car) {
    const carItem = document.createElement('div');
    carItem.className = 'car-item';
    carItem.dataset.inventoryId = car.inventoryId;
    
    const carImageContainer = document.createElement('div');
    carImageContainer.className = 'car-image-container';
    
    const carImage = document.createElement('img');
    carImage.className = 'car-photo';
    carImage.src = car.imageSrc;
    carImage.alt = car.modelName;
    carImage.loading = 'lazy';
    
    // Добавляем обработчик ошибок загрузки изображения
    carImage.onerror = () => {
        // Если картинка не загрузилась — показываем нейтральный placeholder из папки шаблона
        carImage.src = 'template/images/placeholder.jpg';
        carImage.alt = 'Изображение не найдено';
    };
    
    const carDetails = document.createElement('div');
    carDetails.className = 'car-details';
    
    const carModel = document.createElement('h3');
    carModel.className = 'car-model';
    carModel.textContent = car.modelName;
    
    const carButtonContainer = document.createElement('div');
    carButtonContainer.className = 'car-button-container';
    
    const carConsultButton = document.createElement('button');
    carConsultButton.className = 'car-consult-button';
    carConsultButton.type = 'button';
    carConsultButton.textContent = 'Проконсультироваться с ботом';

    // Переход на страницу чат-бота.
    // Сохраняем выбранную модель/ID в localStorage, чтобы на странице чата можно было
    // показать контекст (какой авто пользователь выбрал) и использовать это в логике бота.
    carConsultButton.addEventListener('click', (e) => {
        e.preventDefault();

        try {
            localStorage.setItem('selectedCarModel', String(car?.modelName ?? ''));
            localStorage.setItem('selectedCarInventoryId', String(car?.inventoryId ?? ''));
        } catch (err) {
            // localStorage может быть недоступен в некоторых режимах браузера — это не критично
            console.warn('Не удалось сохранить selectedCar* в localStorage:', err);
        }

        // chat.html лежит в корне frontend рядом с index.html
        window.location.href = 'chat.html';
    });
    
    // Сборка структуры
    carImageContainer.appendChild(carImage);
    carDetails.appendChild(carModel);
    carButtonContainer.appendChild(carConsultButton);
    
    carItem.appendChild(carImageContainer);
    carItem.appendChild(carDetails);
    carItem.appendChild(carButtonContainer);
    
    return carItem;
}