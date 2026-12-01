const foodCards = document.querySelectorAll(".karinderya-food");
const summaryItems = document.getElementById("summary-items");
const totalElement = document.getElementById("order-total");
const confirmation = document.getElementById("order-confirmation");
const orderForm = document.getElementById("order-form");
const orderEntry = document.getElementById("order-entry");
const orderMenu = document.querySelector(".order-menu");
const orderSummary = document.querySelector(".order-summary");
const receipt = document.getElementById("order-receipt");
const receiptTitle = document.getElementById("receipt-title");
const cancelOrderButton = document.getElementById("cancel-order");
const receiptCustomer = document.getElementById("receipt-customer");
const receiptAddress = document.getElementById("receipt-address");
const receiptContact = document.getElementById("receipt-contact");
const receiptPayment = document.getElementById("receipt-payment");
const receiptItems = document.getElementById("receipt-items");
const receiptTotal = document.getElementById("receipt-total");
const currency = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP"
});

function sanitizeQuantity(value) {
    if (value === null || value === undefined || value === "") {
        return 0;
    }

    const quantity = Number(value);
    if (!Number.isFinite(quantity) || quantity < 0) {
        return 0;
    }

    return Math.trunc(quantity);
}

function sanitizePrice(value) {
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : 0;
}

function getOrderItems() {
    return Array.from(foodCards).reduce((items, card) => {
        const quantityInput = card.querySelector(".quantity-input");
        if (!quantityInput) {
            return items;
        }

        const quantity = sanitizeQuantity(quantityInput.value);

        if (quantity > 0) {
            const price = sanitizePrice(card.dataset.price);
            items.push({
                name: card.dataset.name,
                quantity,
                price,
                subtotal: quantity * price
            });
        }

        return items;
    }, []);
}

function updateOrderSummary() {
    if (!summaryItems || !totalElement) {
        return;
    }

    const items = getOrderItems();
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    summaryItems.replaceChildren();
    if (items.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-order";
        emptyItem.textContent = "No items selected yet.";
        summaryItems.append(emptyItem);
    } else {
        items.forEach((item) => {
            const summaryItem = document.createElement("li");
            summaryItem.textContent = `${item.name} × ${item.quantity} — ${currency.format(item.subtotal)}`;
            summaryItems.append(summaryItem);
        });
    }

    totalElement.textContent = currency.format(total);
    if (confirmation) {
        confirmation.textContent = "";
    }
}

function setOrderFormDisabled(disabled) {
    Array.from(orderForm.elements).forEach((element) => {
        if (element !== cancelOrderButton) {
            element.disabled = disabled;
        }
    });
    foodCards.forEach((card) => {
        const quantityInput = card.querySelector(".quantity-input");
        if (quantityInput) {
            quantityInput.disabled = disabled;
        }
    });
}

function showReceipt(items, total, customerName, address, contact, paymentDescription) {
    receiptCustomer.textContent = customerName;
    receiptAddress.textContent = address;
    receiptContact.textContent = contact;
    receiptPayment.textContent = paymentDescription;
    receiptTotal.textContent = currency.format(total);
    receiptItems.replaceChildren();

    items.forEach((item) => {
        const row = document.createElement("li");
        row.className = "receipt-item";

        const description = document.createElement("span");
        description.textContent = `${item.name} × ${item.quantity}`;

        const subtotal = document.createElement("strong");
        subtotal.textContent = currency.format(item.subtotal);

        row.append(description, subtotal);
        receiptItems.append(row);
    });
}

if (foodCards.length > 0) {
    foodCards.forEach((card) => {
        const quantityInput = card.querySelector(".quantity-input");
        if (quantityInput) {
            quantityInput.addEventListener("input", updateOrderSummary);
        }
    });
}

if (orderForm) {
    orderForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const items = getOrderItems();

        if (items.length === 0) {
            if (confirmation) {
                confirmation.textContent = "Please select at least one menu item.";
            }
            return;
        }

        const total = items.reduce((sum, item) => sum + item.subtotal, 0);
        const customerNameInput = document.getElementById("name");
        const addressInput = document.getElementById("address");
        const contactInput = document.getElementById("contact");
        const customerName = customerNameInput ? customerNameInput.value.trim() : "";
        const selectedPayment = orderForm.querySelector('input[name="payment-method"]:checked');

        if (!customerName) {
            if (confirmation) {
                confirmation.textContent = "Please enter your name before placing the order.";
            }
            return;
        }

        if (!selectedPayment) {
            if (confirmation) {
                confirmation.textContent = "Please select a payment method.";
            }
            return;
        }

        const paymentDescription = selectedPayment.value === "digital"
            ? "Digital payment (not processed in this demo)"
            : "Pay in person with cash";

        showReceipt(
            items,
            total,
            customerName,
            addressInput ? addressInput.value.trim() : "",
            contactInput ? contactInput.value.trim() : "",
            paymentDescription
        );
        orderEntry.hidden = true;
        receipt.hidden = false;
        orderMenu.hidden = true;
        orderSummary.hidden = true;
        setOrderFormDisabled(true);
        receiptTitle.focus();
    });
}

if (cancelOrderButton && orderForm) {
    cancelOrderButton.addEventListener("click", () => {
        orderForm.reset();
        foodCards.forEach((card) => {
            const quantityInput = card.querySelector(".quantity-input");
            if (quantityInput) {
                quantityInput.value = "0";
            }
        });
        setOrderFormDisabled(false);
        receipt.hidden = true;
        orderEntry.hidden = false;
        orderMenu.hidden = false;
        orderSummary.hidden = false;
        updateOrderSummary();
        if (confirmation) {
            confirmation.textContent = "Your order has been cancelled.";
        }
        const firstQuantityInput = foodCards[0] && foodCards[0].querySelector(".quantity-input");
        if (firstQuantityInput) {
            firstQuantityInput.focus();
        }
    });
}

updateOrderSummary();