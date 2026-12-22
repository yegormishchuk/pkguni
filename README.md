# Лабораторные работы по компьютерной графике

Общий репозиторий лабораторных работ Мищука Егора. Каждая работа находится в отдельной папке вместе с исходным кодом, тестами и отчётом.

| Работа | Тема | Папка |
| --- | --- | --- |
| №1 | Цветовые модели RGB, XYZ, LAB и CMYK, вариант 3 | [lab1](lab1/) |
| №2 | Чтение метаданных графических файлов JPG, GIF, TIFF, BMP, PNG и PCX | [lab2](lab2/) |
| №3 | Локальная и адаптивная пороговая обработка, порядковые фильтры; вариант 15 | [lab3](lab3/) |
| №4 | Базовые растровые алгоритмы и сглаживание | [lab4](lab4/) |
| №5 | Отсечение отрезков и многоугольников, вариант 15 | [lab5](lab5/) |
| №6 | Каркасная шестерёнка, трёхмерные преобразования и проекции | [lab6](lab6/) |

## Запуск онлайн

| Работа | Где открыть |
| --- | --- |
| №1 | [GitHub Pages](https://yegormishchuk.github.io/pkguni-lab1/) |
| №2 | [Railway](https://pkguni-production.up.railway.app/) |
| №3 | [Railway](https://pkguni-lab3-production.up.railway.app/) |
| №4 | [Railway](https://pkguni-lab4-mishchuk.up.railway.app/) |
| №5 | [Railway](https://pkguni-lab5-production.up.railway.app/) |
| №6 | [Railway](https://pkguni-lab6-production.up.railway.app/) |

## Тесты

Требуется Node.js 20 или новее. Установка npm-зависимостей не нужна.

```sh
npm test
```

Отдельные работы:

```sh
npm run test:lab1
npm run test:lab2
npm run test:lab3
npm run test:lab4
npm run test:lab5
npm run test:lab6
```

## Добавление следующих работ

Создавайте папки `lab7/`, `lab8/` и далее внутри этого репозитория, без вложенного `git init`. Добавляйте работу в таблицу выше и, если есть автоматические тесты, в скрипты корневого `package.json`.

## История

Истории исходных репозиториев `yegormishchuk/pkguni-lab1` и `yegormishchuk/lab2` сохранены при объединении. Старые коммиты содержат пути до переноса; актуальные файлы находятся в `lab1/` и `lab2/`.
