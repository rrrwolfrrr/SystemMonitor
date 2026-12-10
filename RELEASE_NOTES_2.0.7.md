# SystemMonitor 2.0.7

## Изменения

### Dashboard для компьютера

- SMART-данные каждого накопителя теперь отображаются в собственной карточке; отдельная сводная карточка показывает состояние опроса.
- Исправлено сопоставление карточек с дисками, чтобы данные одного накопителя не подменяли данные другого.
- При первом запуске и после сброса макета карточки располагаются в заданном порядке и автоматически переносятся на следующую строку по ширине окна.
- Кнопка-булавка закрепляет карточку на месте. Закреплённая карточка не перемещается, не меняет размер и не удаляется; её положение сохраняется при сбросе остальных карточек.

### Мобильный Dashboard

- Для каждого диска создаётся отдельная SMART-карточка с доступными показателями, а сводная карточка показывает число дисков и состояние обновления.
- Порядок SMART-карточек сохраняется в мобильном профиле.

### Установка и сборка

- В установочный дистрибутив включаются установщики PawnIO и smartmontools 7.5; при установке они запускаются в тихом режиме.
- Установщик запрашивает права администратора заранее и пропускает повторную установку уже зарегистрированного драйвера PawnIO.
- Если стандартное имя выходного установщика занято, сборка повторяется с уникальным именем, не перезаписывая существующий файл.
- Для сборки нужны локальные файлы `PawnIO_setup.exe` и `smartmontools-7.5.win32-setup.exe` в корне проекта.

## Примечание о распространении

Перед публикацией сборки проверьте лицензионные условия и требования к распространению PawnIO и smartmontools.

---

# SystemMonitor 2.0.7

## Changes

### Desktop Dashboard

- SMART data is shown in a separate card for each drive; a summary card reports polling status.
- Fixed drive-to-card matching so one drive's data is not shown in another drive's card.
- On first launch and after resetting the layout, cards use the requested order and flow onto additional rows to fit the available window width.
- Pin cards in place. Pinned cards cannot be moved, resized, or deleted, and their positions are preserved when resetting other cards.

### Mobile Dashboard

- Each drive has its own SMART card with available metrics, while the summary card reports the drive count and refresh status.
- SMART card order is preserved in the mobile profile.

### Installer and build

- The distribution includes the PawnIO and smartmontools 7.5 installers, which run silently during setup.
- Setup requests administrator privileges up front and skips reinstalling an already registered PawnIO driver.
- If the standard installer output name is locked, the build retries with a unique name without overwriting the existing file.
- Building requires local `PawnIO_setup.exe` and `smartmontools-7.5.win32-setup.exe` files in the project root.

## Redistribution note

Review the licensing terms and redistribution requirements for PawnIO and smartmontools before publishing the build.
