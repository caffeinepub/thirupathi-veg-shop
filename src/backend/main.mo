import Time "mo:base/Time";

actor {

  public type OrderStatus = {
    #Pending;
    #Processing;
    #Delivered;
    #Cancelled;
  };

  public type OrderItem = {
    name : Text;
    quantity : Nat;
    price : Float;
  };

  public type Order = {
    id : Nat;
    customerName : Text;
    customerPhone : Text;
    customerAddress : Text;
    items : [OrderItem];
    totalPrice : Float;
    orderDate : Int;
    status : OrderStatus;
  };

  var nextOrderId : Nat = 1;
  var ordersArray : [Order] = [];

  public func placeOrder(
    customerName : Text,
    customerPhone : Text,
    customerAddress : Text,
    items : [OrderItem],
    totalPrice : Float,
  ) : async Nat {
    let orderId = nextOrderId;
    nextOrderId += 1;

    let newOrder : Order = {
      id = orderId;
      customerName = customerName;
      customerPhone = customerPhone;
      customerAddress = customerAddress;
      items = items;
      totalPrice = totalPrice;
      orderDate = Time.now();
      status = #Pending;
    };

    ordersArray := ordersArray.concat([newOrder]);
    orderId;
  };

  public query func getAllOrders() : async [Order] {
    ordersArray.reverse();
  };

  public query func getOrder(id : Nat) : async ?Order {
    ordersArray.find(func(o : Order) : Bool { o.id == id });
  };

  public func updateOrderStatus(id : Nat, newStatus : OrderStatus) : async Bool {
    ordersArray := ordersArray.map(func(o : Order) : Order {
      if (o.id == id) {
        {
          id = o.id;
          customerName = o.customerName;
          customerPhone = o.customerPhone;
          customerAddress = o.customerAddress;
          items = o.items;
          totalPrice = o.totalPrice;
          orderDate = o.orderDate;
          status = newStatus;
        };
      } else {
        o;
      };
    });
    true;
  };

  public query func getOrderCount() : async Nat {
    ordersArray.size();
  };
};
