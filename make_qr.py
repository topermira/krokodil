#!/usr/bin/env python3
"""Делает QR-код со ссылкой на игру: PNG и SVG, уровень коррекции ошибок H.

Установка (один раз):
    pip install "qrcode[pil]"

Запуск:
    python make_qr.py https://ВАШ-ЛОГИН.github.io/krokodil/
    python make_qr.py https://... --out qr-krokodil --box 30

Получатся два файла: qr.png (для печати и слайдов) и qr.svg (векторный,
печатается любого размера без потери качества).
"""
import argparse
import sys
from urllib.parse import urlparse

try:
    import qrcode
    import qrcode.image.svg
    from qrcode.constants import ERROR_CORRECT_H
except ImportError:
    sys.exit('Не найдена библиотека qrcode. Установите её командой:  pip install "qrcode[pil]"')


def parse_args():
    p = argparse.ArgumentParser(
        description="QR-код со ссылкой на сайт: PNG + SVG, коррекция ошибок H (до 30% повреждений).")
    p.add_argument("url", help="ссылка на сайт, например https://login.github.io/krokodil/")
    p.add_argument("-o", "--out", default="qr",
                   help="имя файлов без расширения (по умолчанию qr → qr.png и qr.svg)")
    p.add_argument("--box", type=int, default=25,
                   help="размер одного «квадратика» в пикселях для PNG (по умолчанию 25)")
    p.add_argument("--border", type=int, default=4,
                   help="белое поле вокруг кода в квадратиках (не меньше 4, по умолчанию 4)")
    return p.parse_args()


def check_url(url):
    u = urlparse(url)
    if u.scheme not in ("http", "https") or not u.netloc:
        sys.exit(f"Похоже, это не ссылка: {url!r}. Нужен полный адрес, начинающийся с https://")
    if u.scheme == "http":
        print("Внимание: ссылка начинается с http://. Для GitHub Pages и Cloudflare Pages лучше https://")


def build(url, box, border):
    qr = qrcode.QRCode(version=None, error_correction=ERROR_CORRECT_H,
                       box_size=box, border=border)
    qr.add_data(url)
    qr.make(fit=True)
    return qr


def main():
    # консоль Windows бывает не в UTF-8 — не падаем на непечатаемых символах
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(errors="replace")
        except (AttributeError, ValueError):
            pass
    args = parse_args()
    url = args.url.strip()
    check_url(url)
    border = max(4, args.border)
    box = max(4, args.box)

    # PNG: чёрное на белом — так код читается любыми камерами
    qr = build(url, box, border)
    png_path = f"{args.out}.png"
    qr.make_image(fill_color="black", back_color="white").save(png_path)

    # SVG: векторный путь с белым фоном
    svg_qr = build(url, 10, border)
    svg_path = f"{args.out}.svg"
    svg_qr.make_image(image_factory=qrcode.image.svg.SvgPathFillImage).save(svg_path)

    modules = qr.modules_count
    side_px = (modules + 2 * border) * box
    print(f"Готово: {png_path} ({side_px}x{side_px} px) и {svg_path}")
    print(f"Ссылка: {url}")
    print(f"Версия QR: {qr.version}, модулей: {modules}x{modules}, коррекция ошибок: H")
    print("Совет: при печати делайте код не меньше 4 на 4 см и проверьте его камерой телефона.")


if __name__ == "__main__":
    main()
